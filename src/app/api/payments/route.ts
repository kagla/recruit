import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { createPaymentSchema } from "@/lib/validations/payment";
import { randomUUID } from "crypto";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where: { userId: session.userId },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.payment.count({ where: { userId: session.userId } }),
    ]);

    return NextResponse.json({
      payments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Payment list error:", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const body = await req.json();
    const result = createPaymentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { paymentType, amount, description, metadata } = result.data;

    const orderId = `ORDER_${Date.now()}_${randomUUID().slice(0, 8)}`;

    const payment = await prisma.payment.create({
      data: {
        userId: session.userId,
        paymentType,
        amount,
        orderId,
        description: description || null,
        metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : undefined,
        status: "PENDING",
      },
    });

    return NextResponse.json({
      success: true,
      orderId: payment.orderId,
      paymentId: payment.id,
      amount: payment.amount,
    });
  } catch (error) {
    console.error("Payment create error:", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
