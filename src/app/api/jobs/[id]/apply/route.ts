import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { applicationCreateSchema } from "@/lib/validations/job-posting";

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
        { error: "개인회원만 지원이 가능합니다." },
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

    // Check if job exists and is active
    const job = await prisma.jobPosting.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      return NextResponse.json(
        { error: "공고를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    if (job.status !== "ACTIVE") {
      return NextResponse.json(
        { error: "마감된 공고에는 지원할 수 없습니다." },
        { status: 400 }
      );
    }

    // Check if user has active seeking coupon
    const profile = await prisma.individualProfile.findUnique({
      where: { userId: session.userId },
      select: { isSeekingActive: true, seekingExpiresAt: true },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "프로필을 먼저 작성해주세요." },
        { status: 400 }
      );
    }

    const isSeekerActive =
      profile.isSeekingActive &&
      (!profile.seekingExpiresAt || profile.seekingExpiresAt > new Date());

    if (!isSeekerActive) {
      return NextResponse.json(
        { error: "구직등록이 필요합니다. 구직등록 쿠폰을 구매해주세요." },
        { status: 403 }
      );
    }

    // Check if already applied
    const existingApplication = await prisma.application.findUnique({
      where: {
        jobPostingId_userId: {
          jobPostingId: jobId,
          userId: session.userId,
        },
      },
    });

    if (existingApplication) {
      return NextResponse.json(
        { error: "이미 지원한 공고입니다." },
        { status: 409 }
      );
    }

    const body = await req.json();
    const result = applicationCreateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const application = await prisma.application.create({
      data: {
        jobPostingId: jobId,
        userId: session.userId,
        coverLetter: result.data.coverLetter || null,
      },
    });

    // Notify the employer
    await prisma.notification.create({
      data: {
        userId: job.userId,
        title: "새로운 지원자",
        message: `"${job.title}" 공고에 새로운 지원자가 있습니다.`,
        type: "application",
        link: `/mypage/postings/${job.id}/applications`,
      },
    });

    return NextResponse.json({ application }, { status: 201 });
  } catch (error) {
    console.error("Application error:", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
