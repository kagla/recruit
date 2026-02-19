import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: session.userId },
      include: {
        jobPosting: {
          select: {
            id: true,
            title: true,
            region: true,
            jobType: true,
            salaryMin: true,
            salaryMax: true,
            salaryType: true,
            status: true,
            expiresAt: true,
            user: {
              select: {
                corporateProfile: {
                  select: { companyName: true },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ bookmarks });
  } catch (error) {
    console.error("Get bookmarks error:", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
