import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { PRICING } from "@/lib/constants";
import type { CorporateTier } from "@/generated/prisma/client";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const profileId = parseInt(id, 10);

    if (isNaN(profileId)) {
      return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
    }

    // Fetch the seeker profile
    const profile = await prisma.individualProfile.findUnique({
      where: { id: profileId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            profileImage: true,
          },
        },
        attachments: true,
      },
    });

    if (!profile || !profile.isSeekingActive) {
      return NextResponse.json(
        { error: "구직자를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    // Check if viewer is logged in and is corporate
    const session = await getSession();

    // Basic info (available to everyone)
    const basicInfo = {
      id: profile.id,
      userId: profile.user.id,
      nameInitial: profile.user.name
        ? profile.user.name.charAt(0) + "**"
        : "**",
      nationality: profile.nationality,
      gender: profile.gender,
      visaType: profile.visaType,
      desiredRegion: profile.desiredRegion,
      desiredJobType: profile.desiredJobType,
      koreanLevel: profile.koreanLevel,
      desiredSalary: profile.desiredSalary,
      profileImage: profile.user.profileImage,
      createdAt: profile.createdAt,
    };

    // If not logged in or not corporate, return basic info only
    if (!session || session.userType !== "CORPORATE") {
      return NextResponse.json({
        profile: basicInfo,
        accessLevel: "basic",
        message: "기업회원 로그인 후 상세 이력서를 확인할 수 있습니다.",
      });
    }

    // Check if corporate user has already viewed this profile
    const existingView = await prisma.resumeView.findFirst({
      where: {
        viewerUserId: session.userId,
        viewedProfileId: profile.id,
      },
    });

    if (existingView) {
      // Already viewed - return full data
      return NextResponse.json({
        profile: {
          ...basicInfo,
          name: profile.user.name,
          birthDate: profile.birthDate
            ? profile.birthDate.toISOString().split("T")[0]
            : null,
          visaExpiry: profile.visaExpiry
            ? profile.visaExpiry.toISOString().split("T")[0]
            : null,
          address: profile.address,
          email: profile.email,
          education: profile.education,
          experience: profile.experience,
          skills: profile.skills,
          certifications: profile.certifications,
          introduction: profile.introduction,
          availableDate: profile.availableDate
            ? profile.availableDate.toISOString().split("T")[0]
            : null,
          attachments: profile.attachments,
        },
        accessLevel: "full",
      });
    }

    // Check corporate tier and credits
    const corpProfile = await prisma.corporateProfile.findUnique({
      where: { userId: session.userId },
    });

    if (!corpProfile) {
      return NextResponse.json({
        profile: basicInfo,
        accessLevel: "basic",
        message: "기업 프로필을 먼저 등록해주세요.",
      });
    }

    // Check free resume view allowance based on tier
    const tier = corpProfile.tier as CorporateTier;
    const freeViewLimit =
      PRICING.freeResumeViews[tier] || 0;

    // Count views this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const monthlyViewCount = await prisma.resumeView.count({
      where: {
        viewerUserId: session.userId,
        creditUsed: 0,
        createdAt: { gte: startOfMonth },
      },
    });

    const hasFreeViews = monthlyViewCount < freeViewLimit;

    // Check credit balance
    const creditAccount = await prisma.creditAccount.findUnique({
      where: { userId: session.userId },
    });

    const creditBalance = creditAccount?.balance || 0;
    const canView = hasFreeViews || creditBalance > 0;

    if (!canView) {
      return NextResponse.json({
        profile: basicInfo,
        accessLevel: "basic",
        message: "이용권이 부족합니다. 이용권을 구매해주세요.",
        freeViewsRemaining: 0,
        creditBalance: 0,
      });
    }

    // Use a credit or free view
    if (hasFreeViews) {
      // Use free view
      await prisma.resumeView.create({
        data: {
          viewerUserId: session.userId,
          viewedProfileId: profile.id,
          creditUsed: 0,
        },
      });
    } else {
      // Use credit
      await prisma.$transaction([
        prisma.resumeView.create({
          data: {
            viewerUserId: session.userId,
            viewedProfileId: profile.id,
            creditUsed: 1,
          },
        }),
        prisma.creditAccount.update({
          where: { userId: session.userId },
          data: { balance: { decrement: 1 } },
        }),
        prisma.creditTransaction.create({
          data: {
            creditAccountId: creditAccount!.id,
            amount: -1,
            type: "RESUME_VIEW",
            description: `이력서 열람: ${profile.user.name}`,
            referenceId: String(profile.id),
          },
        }),
      ]);
    }

    // Return full profile data
    return NextResponse.json({
      profile: {
        ...basicInfo,
        name: profile.user.name,
        birthDate: profile.birthDate
          ? profile.birthDate.toISOString().split("T")[0]
          : null,
        visaExpiry: profile.visaExpiry
          ? profile.visaExpiry.toISOString().split("T")[0]
          : null,
        address: profile.address,
        email: profile.email,
        education: profile.education,
        experience: profile.experience,
        skills: profile.skills,
        certifications: profile.certifications,
        introduction: profile.introduction,
        availableDate: profile.availableDate
          ? profile.availableDate.toISOString().split("T")[0]
          : null,
        attachments: profile.attachments,
      },
      accessLevel: "full",
      freeViewsRemaining: hasFreeViews
        ? freeViewLimit - monthlyViewCount - 1
        : 0,
      creditBalance: hasFreeViews ? creditBalance : creditBalance - 1,
    });
  } catch (error) {
    console.error("Get seeker detail error:", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
