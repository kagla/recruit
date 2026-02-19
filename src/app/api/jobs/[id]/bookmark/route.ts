import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(req: NextRequest, context: RouteContext) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "로그인이 필요합니다." },
        { status: 401 }
      );
    }

    if (session.userType !== "INDIVIDUAL") {
      return NextResponse.json(
        { error: "개인회원만 스크랩이 가능합니다." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const jobId = parseInt(id, 10);
    if (isNaN(jobId)) {
      return NextResponse.json(
        { error: "유효하지 않은 공고 ID입니다." },
        { status: 400 }
      );
    }

    // Check if job exists
    const job = await prisma.jobPosting.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      return NextResponse.json(
        { error: "공고를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    // Toggle bookmark
    const existingBookmark = await prisma.bookmark.findUnique({
      where: {
        userId_jobPostingId: {
          userId: session.userId,
          jobPostingId: jobId,
        },
      },
    });

    if (existingBookmark) {
      await prisma.bookmark.delete({
        where: { id: existingBookmark.id },
      });
      return NextResponse.json({ bookmarked: false });
    } else {
      await prisma.bookmark.create({
        data: {
          userId: session.userId,
          jobPostingId: jobId,
        },
      });
      return NextResponse.json({ bookmarked: true });
    }
  } catch (error) {
    console.error("Bookmark error:", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
