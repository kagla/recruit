import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { purchaseCreditSchema } from "@/lib/validations/payment";
import { PRICING } from "@/lib/constants";
import { randomUUID } from "crypto";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const body = await req.json();
    const result = purchaseCreditSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { creditAmount, isMembership } = result.data;
    const amount = parseInt(creditAmount);

    // Determine price based on membership status
    const priceTable = isMembership ? PRICING.credit.membership : PRICING.credit.general;
    const price = priceTable[amount as keyof typeof priceTable];

    if (!price) {
      return NextResponse.json({ error: "유효하지 않은 이용권 수량입니다." }, { status: 400 });
    }

    // If membership pricing requested, verify user has membership
    if (isMembership) {
      const corporateProfile = await prisma.corporateProfile.findUnique({
        where: { userId: session.userId },
      });

      if (!corporateProfile || corporateProfile.tier === "ASSOCIATE") {
        return NextResponse.json(
          { error: "멤버십 회원만 멤버십 가격으로 구매할 수 있습니다." },
          { status: 403 }
        );
      }
    }

    const orderId = `CREDIT_${Date.now()}_${randomUUID().slice(0, 8)}`;

    const payment = await prisma.payment.create({
      data: {
        userId: session.userId,
        paymentType: "CREDIT_PURCHASE",
        amount: price,
        orderId,
        description: `이용권 ${amount}회`,
        metadata: { creditAmount: amount },
        status: "PENDING",
      },
    });

    return NextResponse.json({
      success: true,
      orderId: payment.orderId,
      amount: payment.amount,
      orderName: `이용권 ${amount}회`,
    });
  } catch (error) {
    console.error("Credit purchase error:", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
