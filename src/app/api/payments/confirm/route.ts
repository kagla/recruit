import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { confirmPaymentSchema } from "@/lib/validations/payment";
import type { CorporateTier, CouponType } from "@/generated/prisma/client";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const body = await req.json();
    const result = confirmPaymentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { paymentKey, orderId, amount } = result.data;

    // Find the pending payment
    const payment = await prisma.payment.findUnique({
      where: { orderId },
    });

    if (!payment) {
      return NextResponse.json({ error: "결제 정보를 찾을 수 없습니다." }, { status: 404 });
    }

    if (payment.userId !== session.userId) {
      return NextResponse.json({ error: "권한이 없습니다." }, { status: 403 });
    }

    if (payment.status !== "PENDING") {
      return NextResponse.json({ error: "이미 처리된 결제입니다." }, { status: 400 });
    }

    if (payment.amount !== amount) {
      return NextResponse.json({ error: "결제 금액이 일치하지 않습니다." }, { status: 400 });
    }

    // Call Toss Payments confirm API
    const secretKey = process.env.TOSS_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json({ error: "결제 설정 오류입니다." }, { status: 500 });
    }

    const tossResponse = await fetch("https://api.tosspayments.com/v1/payments/confirm", {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(secretKey + ":").toString("base64")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ paymentKey, orderId, amount }),
    });

    const tossData = await tossResponse.json();

    if (!tossResponse.ok) {
      // Toss payment failed
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: "FAILED",
          failReason: tossData.message || "결제 승인에 실패했습니다.",
        },
      });

      return NextResponse.json(
        { error: tossData.message || "결제 승인에 실패했습니다." },
        { status: 400 }
      );
    }

    // Update payment as completed
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "COMPLETED",
        paymentKey,
        method: tossData.method || null,
        cardCompany: tossData.card?.company || null,
        cardNumber: tossData.card?.number || null,
        receiptUrl: tossData.receipt?.url || null,
        paidAt: new Date(),
      },
    });

    // Activate purchased item based on payment type
    const metadata = payment.metadata as Record<string, unknown> | null;

    switch (payment.paymentType) {
      case "MEMBERSHIP": {
        const tier = (metadata?.tier as CorporateTier) || "REGULAR";
        const expiryDate = new Date();
        expiryDate.setFullYear(expiryDate.getFullYear() + 1);

        await prisma.corporateProfile.updateMany({
          where: { userId: session.userId },
          data: {
            tier,
            membershipExpiry: expiryDate,
          },
        });
        break;
      }

      case "COUPON_POSTING":
      case "COUPON_SEEKING": {
        const couponType = metadata?.couponType as CouponType;
        if (couponType) {
          const days = couponType.includes("30") ? 30 : 60;
          const expiresAt = new Date();
          expiresAt.setDate(expiresAt.getDate() + days);

          await prisma.coupon.create({
            data: {
              userId: session.userId,
              type: couponType,
              status: "ACTIVE",
              activatedAt: new Date(),
              expiresAt,
              paymentId: payment.id,
            },
          });
        }
        break;
      }

      case "CREDIT_PURCHASE": {
        const creditAmount = (metadata?.creditAmount as number) || 0;
        if (creditAmount > 0) {
          // Upsert credit account
          const creditAccount = await prisma.creditAccount.upsert({
            where: { userId: session.userId },
            update: {
              balance: { increment: creditAmount },
            },
            create: {
              userId: session.userId,
              balance: creditAmount,
            },
          });

          // Record transaction
          await prisma.creditTransaction.create({
            data: {
              creditAccountId: creditAccount.id,
              amount: creditAmount,
              type: "PURCHASE",
              description: `이용권 ${creditAmount}회 구매`,
              referenceId: payment.orderId,
            },
          });
        }
        break;
      }
    }

    return NextResponse.json({
      success: true,
      paymentType: payment.paymentType,
      orderId: payment.orderId,
    });
  } catch (error) {
    console.error("Payment confirm error:", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
