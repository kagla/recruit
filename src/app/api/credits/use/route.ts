import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { useCreditSchema } from "@/lib/validations/payment";
import { PRICING } from "@/lib/constants";
import type { CorporateTier } from "@/generated/prisma/client";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    if (session.userType !== "CORPORATE") {
      return NextResponse.json(
        { error: "기업회원만 이력서를 열람할 수 있습니다." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const result = useCreditSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { profileId } = result.data;

    // Check if already viewed
    const existingView = await prisma.resumeView.findFirst({
      where: {
        viewerUserId: session.userId,
        viewedProfileId: profileId,
      },
    });

    if (existingView) {
      return NextResponse.json({
        success: true,
        message: "이미 열람한 이력서입니다.",
        alreadyViewed: true,
      });
    }

    // Check if profile exists
    const profile = await prisma.individualProfile.findUnique({
      where: { id: profileId },
    });

    if (!profile) {
      return NextResponse.json({ error: "프로필을 찾을 수 없습니다." }, { status: 404 });
    }

    // Check free resume views from membership
    const corporateProfile = await prisma.corporateProfile.findUnique({
      where: { userId: session.userId },
    });

    const tier = corporateProfile?.tier || "ASSOCIATE";
    const freeViews = PRICING.freeResumeViews[tier as CorporateTier] || 0;

    // Count views this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const monthlyFreeViews = await prisma.resumeView.count({
      where: {
        viewerUserId: session.userId,
        creditUsed: 0,
        createdAt: { gte: startOfMonth },
      },
    });

    if (monthlyFreeViews < freeViews) {
      // Free view available
      await prisma.resumeView.create({
        data: {
          viewerUserId: session.userId,
          viewedProfileId: profileId,
          creditUsed: 0,
        },
      });

      return NextResponse.json({
        success: true,
        creditUsed: 0,
        freeViewsRemaining: freeViews - monthlyFreeViews - 1,
      });
    }

    // Use credit
    const creditAccount = await prisma.creditAccount.findUnique({
      where: { userId: session.userId },
    });

    if (!creditAccount || creditAccount.balance < 1) {
      return NextResponse.json(
        { error: "이용권이 부족합니다. 이용권을 구매해주세요." },
        { status: 400 }
      );
    }

    // Deduct credit and create records in a transaction
    await prisma.$transaction(async (tx) => {
      await tx.creditAccount.update({
        where: { id: creditAccount.id },
        data: { balance: { decrement: 1 } },
      });

      await tx.creditTransaction.create({
        data: {
          creditAccountId: creditAccount.id,
          amount: -1,
          type: "USE",
          description: `이력서 열람 (프로필 #${profileId})`,
          referenceId: `PROFILE_${profileId}`,
        },
      });

      await tx.resumeView.create({
        data: {
          viewerUserId: session.userId,
          viewedProfileId: profileId,
          creditUsed: 1,
        },
      });
    });

    return NextResponse.json({
      success: true,
      creditUsed: 1,
      remainingBalance: creditAccount.balance - 1,
    });
  } catch (error) {
    console.error("Credit use error:", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
