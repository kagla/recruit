import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { purchaseCouponSchema } from "@/lib/validations/payment";
import { PRICING } from "@/lib/constants";
import { randomUUID } from "crypto";
import type { PaymentType } from "@/generated/prisma/client";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const body = await req.json();
    const result = purchaseCouponSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { couponType } = result.data;
    const price = PRICING.coupon[couponType];

    if (!price) {
      return NextResponse.json({ error: "유효하지 않은 쿠폰 종류입니다." }, { status: 400 });
    }

    // Determine payment type
    const paymentType: PaymentType = couponType.startsWith("JOB_POSTING")
      ? "COUPON_POSTING"
      : "COUPON_SEEKING";

    // Map coupon type to name for order description
    const couponNames: Record<string, string> = {
      JOB_SEEKING_30: "구직등록 30일 쿠폰",
      JOB_SEEKING_60: "구직등록 60일 쿠폰",
      JOB_POSTING_30: "구인등록 30일 쿠폰",
      JOB_POSTING_60: "구인등록 60일 쿠폰",
    };

    const orderId = `COUPON_${Date.now()}_${randomUUID().slice(0, 8)}`;
    const orderName = couponNames[couponType] || "쿠폰";

    const payment = await prisma.payment.create({
      data: {
        userId: session.userId,
        paymentType,
        amount: price,
        orderId,
        description: orderName,
        metadata: { couponType },
        status: "PENDING",
      },
    });

    return NextResponse.json({
      success: true,
      orderId: payment.orderId,
      amount: payment.amount,
      orderName,
    });
  } catch (error) {
    console.error("Coupon purchase error:", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
