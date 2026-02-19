import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendSmsSchema } from "@/lib/validations/auth";
import { smsProvider, generateVerificationCode } from "@/lib/sms";
import { SMS_CODE_EXPIRY_MINUTES, SMS_MAX_ATTEMPTS } from "@/lib/constants";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = sendSmsSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { phone } = result.data;

    // Rate limit: max 5 codes per phone per 10 minutes
    const recentCodes = await prisma.smsVerification.count({
      where: {
        phone,
        createdAt: { gte: new Date(Date.now() - 10 * 60 * 1000) },
      },
    });

    if (recentCodes >= SMS_MAX_ATTEMPTS) {
      return NextResponse.json(
        { error: "너무 많은 요청입니다. 잠시 후 다시 시도하세요." },
        { status: 429 }
      );
    }

    const code = generateVerificationCode();
    const expiresAt = new Date(
      Date.now() + SMS_CODE_EXPIRY_MINUTES * 60 * 1000
    );

    await prisma.smsVerification.create({
      data: { phone, code, expiresAt },
    });

    await smsProvider.sendVerificationCode(phone, code);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Send SMS error:", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
