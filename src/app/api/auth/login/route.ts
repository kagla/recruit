import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations/auth";
import { createSession } from "@/lib/session";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = loginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { phone, pin, code } = result.data;

    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: "등록되지 않은 번호이거나 비활성화된 계정입니다." },
        { status: 400 }
      );
    }

    // Login with OTP PIN
    if (pin) {
      if (!user.otpPin) {
        return NextResponse.json(
          { error: "간편 비밀번호가 설정되어 있지 않습니다." },
          { status: 400 }
        );
      }

      const isValid = await bcrypt.compare(pin, user.otpPin);
      if (!isValid) {
        return NextResponse.json(
          { error: "비밀번호가 일치하지 않습니다." },
          { status: 400 }
        );
      }
    }
    // Login with SMS code
    else if (code) {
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
          { error: "인증번호가 유효하지 않습니다." },
          { status: 400 }
        );
      }
    } else {
      return NextResponse.json(
        { error: "비밀번호 또는 인증번호를 입력하세요." },
        { status: 400 }
      );
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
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
        hasPin: !!user.otpPin,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
