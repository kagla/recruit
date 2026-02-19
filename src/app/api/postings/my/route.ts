import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    if (session.userType !== "CORPORATE") {
      return NextResponse.json({ error: "기업회원만 접근할 수 있습니다." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const where: any = { userId: session.userId };
    if (status) {
      where.status = status;
    }

    const postings = await prisma.jobPosting.findMany({
      where,
      include: {
        _count: {
          select: { applications: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formatted = postings.map((p) => ({
      id: p.id,
      title: p.title,
      region: p.region,
      jobType: p.jobType,
      status: p.status,
      viewCount: p.viewCount,
      applicantCount: p._count.applications,
      createdAt: p.createdAt,
      expiresAt: p.expiresAt,
    }));

    return NextResponse.json({ postings: formatted });
  } catch (error) {
    console.error("Get my postings error:", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
