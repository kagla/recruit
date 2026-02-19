import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { phone } = await req.json();

    const user = await prisma.user.findUnique({
      where: { phone },
      select: { id: true, otpPin: true },
    });

    return NextResponse.json({
      exists: !!user,
      hasPin: !!user?.otpPin,
    });
  } catch {
    return NextResponse.json({ exists: false, hasPin: false });
  }
}
