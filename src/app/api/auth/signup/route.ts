import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { signupSchema } from "@/lib/validations/auth";
import { createSession } from "@/lib/session";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = signupSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { phone, name, userType, code } = result.data;

    // Check if phone is already registered
    const existingUser = await prisma.user.findUnique({ where: { phone } });
    if (existingUser) {
      return NextResponse.json(
        { error: "이미 등록된 핸드폰 번호입니다." },
        { status: 400 }
      );
    }

    // Verify SMS code was validated
    const verification = await prisma.smsVerification.findFirst({
      where: {
        phone,
        code,
        verified: true,
      },
      orderBy: { createdAt: "desc" },
    });

    if (!verification) {
      return NextResponse.json(
        { error: "인증이 완료되지 않았습니다." },
        { status: 400 }
      );
    }

    // Create user
    const user = await prisma.user.create({
      data: {
        phone,
        name,
        userType: userType as "INDIVIDUAL" | "CORPORATE",
        isVerified: true,
      },
    });

    // Create profile based on type
    if (userType === "INDIVIDUAL") {
      await prisma.individualProfile.create({
        data: { userId: user.id },
      });
    } else {
      await prisma.corporateProfile.create({
        data: {
          userId: user.id,
          companyName: "",
          businessNumber: "",
        },
      });
    }

    // Create credit account
    await prisma.creditAccount.create({
      data: { userId: user.id },
    });

    // Create session
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    await createSession(user.id, user.userType, session.id);

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        userType: user.userType,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
