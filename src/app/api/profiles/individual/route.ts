import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import {
  individualProfileSchema,
  checkIndividualCompleteness,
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

    if (session.userType !== "INDIVIDUAL") {
      return NextResponse.json(
        { error: "개인회원만 접근할 수 있습니다." },
        { status: 403 }
      );
    }

    const profile = await prisma.individualProfile.findUnique({
      where: { userId: session.userId },
      include: {
        attachments: true,
      },
    });

    if (!profile) {
      // Return empty profile structure for new users
      return NextResponse.json({ profile: null });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { name: true, phone: true, profileImage: true },
    });

    const completeness = checkIndividualCompleteness(
      profile as unknown as Record<string, unknown>
    );

    return NextResponse.json({
      profile: {
        ...profile,
        birthDate: profile.birthDate
          ? profile.birthDate.toISOString().split("T")[0]
          : null,
        visaExpiry: profile.visaExpiry
          ? profile.visaExpiry.toISOString().split("T")[0]
          : null,
        availableDate: profile.availableDate
          ? profile.availableDate.toISOString().split("T")[0]
          : null,
        userName: user?.name,
        userPhone: user?.phone,
        profileImage: user?.profileImage,
      },
      completeness,
    });
  } catch (error) {
    console.error("Get individual profile error:", error);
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

    if (session.userType !== "INDIVIDUAL") {
      return NextResponse.json(
        { error: "개인회원만 접근할 수 있습니다." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const result = individualProfileSchema.safeParse(body);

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

    // Convert date strings to Date objects
    if (updateData.birthDate && typeof updateData.birthDate === "string") {
      updateData.birthDate = new Date(updateData.birthDate);
    }
    if (updateData.visaExpiry && typeof updateData.visaExpiry === "string") {
      updateData.visaExpiry = new Date(updateData.visaExpiry);
    }
    if (updateData.availableDate && typeof updateData.availableDate === "string") {
      updateData.availableDate = new Date(updateData.availableDate);
    }

    // Convert desiredSalary
    if (updateData.desiredSalary !== null && updateData.desiredSalary !== undefined) {
      updateData.desiredSalary = Number(updateData.desiredSalary);
      if (isNaN(updateData.desiredSalary as number)) {
        updateData.desiredSalary = null;
      }
    }

    // Check completeness
    const completeness = checkIndividualCompleteness(
      updateData as Record<string, unknown>
    );
    updateData.isResumeComplete = completeness.isComplete;

    // Update profile image if provided
    if (body.profileImage !== undefined) {
      await prisma.user.update({
        where: { id: session.userId },
        data: { profileImage: body.profileImage || null },
      });
    }

    // Upsert the profile
    const profile = await prisma.individualProfile.upsert({
      where: { userId: session.userId },
      update: updateData,
      create: {
        userId: session.userId,
        ...updateData,
      },
    });

    return NextResponse.json({
      success: true,
      profile,
      completeness,
    });
  } catch (error) {
    console.error("Update individual profile error:", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
