import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { jobPostingUpdateSchema } from "@/lib/validations/job-posting";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const jobId = parseInt(id, 10);
    if (isNaN(jobId)) {
      return NextResponse.json(
        { error: "유효하지 않은 공고 ID입니다." },
        { status: 400 }
      );
    }

    const job = await prisma.jobPosting.findUnique({
      where: { id: jobId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            corporateProfile: {
              select: {
                companyName: true,
                logoUrl: true,
                industry: true,
                employeeCount: true,
                address: true,
                website: true,
                description: true,
              },
            },
          },
        },
        _count: {
          select: { applications: true, bookmarks: true },
        },
      },
    });

    if (!job) {
      return NextResponse.json(
        { error: "공고를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    // Increment view count
    await prisma.jobPosting.update({
      where: { id: jobId },
      data: { viewCount: { increment: 1 } },
    });

    // Check if current user has bookmarked/applied
    const session = await getSession();
    let isBookmarked = false;
    let hasApplied = false;
    let isSeeker = false;

    if (session) {
      const [bookmark, application, profile] = await Promise.all([
        prisma.bookmark.findUnique({
          where: {
            userId_jobPostingId: {
              userId: session.userId,
              jobPostingId: jobId,
            },
          },
        }),
        prisma.application.findUnique({
          where: {
            jobPostingId_userId: {
              jobPostingId: jobId,
              userId: session.userId,
            },
          },
        }),
        session.userType === "INDIVIDUAL"
          ? prisma.individualProfile.findUnique({
              where: { userId: session.userId },
              select: { isSeekingActive: true, seekingExpiresAt: true },
            })
          : null,
      ]);

      isBookmarked = !!bookmark;
      hasApplied = !!application;
      isSeeker =
        !!profile?.isSeekingActive &&
        (!profile.seekingExpiresAt || profile.seekingExpiresAt > new Date());
    }

    return NextResponse.json({
      job: {
        ...job,
        viewCount: job.viewCount + 1,
      },
      isBookmarked,
      hasApplied,
      isSeeker,
    });
  } catch (error) {
    console.error("Job detail error:", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "로그인이 필요합니다." },
        { status: 401 }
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

    const existingJob = await prisma.jobPosting.findUnique({
      where: { id: jobId },
    });

    if (!existingJob) {
      return NextResponse.json(
        { error: "공고를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    if (existingJob.userId !== session.userId && session.userType !== "ADMIN") {
      return NextResponse.json(
        { error: "수정 권한이 없습니다." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const result = jobPostingUpdateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { visaTypes, expiresAt, ...rest } = result.data;

    const updateData: Record<string, unknown> = { ...rest };
    if (visaTypes) {
      updateData.visaTypes = visaTypes.join(",");
    }
    if (expiresAt !== undefined) {
      updateData.expiresAt = expiresAt ? new Date(expiresAt) : null;
    }

    const updatedJob = await prisma.jobPosting.update({
      where: { id: jobId },
      data: updateData,
    });

    return NextResponse.json({ job: updatedJob });
  } catch (error) {
    console.error("Job update error:", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "로그인이 필요합니다." },
        { status: 401 }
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

    const existingJob = await prisma.jobPosting.findUnique({
      where: { id: jobId },
    });

    if (!existingJob) {
      return NextResponse.json(
        { error: "공고를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    if (existingJob.userId !== session.userId && session.userType !== "ADMIN") {
      return NextResponse.json(
        { error: "삭제 권한이 없습니다." },
        { status: 403 }
      );
    }

    await prisma.jobPosting.delete({ where: { id: jobId } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Job delete error:", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
