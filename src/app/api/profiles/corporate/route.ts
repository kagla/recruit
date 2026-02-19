import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import {
  corporateProfileSchema,
  checkCorporateCompleteness,
} from "@/lib/validations/profile";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "로그인이 필요합니다." },
        { status: 401 }
      );
    }

    if (session.userType !== "CORPORATE") {
      return NextResponse.json(
        { error: "기업회원만 접근할 수 있습니다." },
        { status: 403 }
      );
    }

    const profile = await prisma.corporateProfile.findUnique({
      where: { userId: session.userId },
      include: {
        businessDocuments: true,
      },
    });

    if (!profile) {
      return NextResponse.json({ profile: null });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { name: true, phone: true },
    });

    const completeness = checkCorporateCompleteness(
      profile as unknown as Record<string, unknown>
    );

    return NextResponse.json({
      profile: {
        ...profile,
        userName: user?.name,
        userPhone: user?.phone,
      },
      completeness,
    });
  } catch (error) {
    console.error("Get corporate profile error:", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "로그인이 필요합니다." },
        { status: 401 }
      );
    }

    if (session.userType !== "CORPORATE") {
      return NextResponse.json(
        { error: "기업회원만 접근할 수 있습니다." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const result = corporateProfileSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const data = result.data;

    // Build update data, converting empty strings to null
    const updateData: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      if (value === "" || value === undefined) {
        updateData[key] = null;
      } else {
        updateData[key] = value;
      }
    }

    // Convert employeeCount
    if (
      updateData.employeeCount !== null &&
      updateData.employeeCount !== undefined
    ) {
      updateData.employeeCount = Number(updateData.employeeCount);
      if (isNaN(updateData.employeeCount as number)) {
        updateData.employeeCount = null;
      }
    }

    // Check completeness
    const completeness = checkCorporateCompleteness(
      updateData as Record<string, unknown>
    );
    updateData.isProfileComplete = completeness.isComplete;

    // Update logo if provided
    if (body.logoUrl !== undefined) {
      updateData.logoUrl = body.logoUrl || null;
    }

    // Upsert the profile
    const profile = await prisma.corporateProfile.upsert({
      where: { userId: session.userId },
      update: updateData,
      create: {
        userId: session.userId,
        companyName: (updateData.companyName as string) || "",
        businessNumber: (updateData.businessNumber as string) || "",
        ...updateData,
      },
    });

    return NextResponse.json({
      success: true,
      profile,
      completeness,
    });
  } catch (error) {
    console.error("Update corporate profile error:", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
