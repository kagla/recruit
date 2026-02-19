import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySmsSchema } from "@/lib/validations/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = verifySmsSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { phone, code } = result.data;

    const verification = await prisma.smsVerification.findFirst({
      where: {
        phone,
        code,
        verified: false,
        expiresAt: { gte: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!verification) {
      return NextResponse.json(
        { error: "인증번호가 유효하지 않거나 만료되었습니다." },
        { status: 400 }
      );
    }

    if (verification.attempts >= 5) {
      return NextResponse.json(
        { error: "인증 시도 횟수를 초과했습니다." },
        { status: 400 }
      );
    }

    await prisma.smsVerification.update({
      where: { id: verification.id },
      data: { verified: true },
    });

    return NextResponse.json({ success: true, verified: true });
  } catch (error) {
    console.error("Verify SMS error:", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
