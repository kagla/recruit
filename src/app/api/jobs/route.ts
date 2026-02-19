import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import {
  jobPostingCreateSchema,
  jobPostingFilterSchema,
} from "@/lib/validations/job-posting";
import { ITEMS_PER_PAGE } from "@/lib/constants";
import type { Prisma } from "@/generated/prisma/client";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const parsed = jobPostingFilterSchema.safeParse({
      page: searchParams.get("page") || "1",
      region: searchParams.get("region") || undefined,
      jobType: searchParams.get("jobType") || undefined,
      visaType: searchParams.get("visaType") || undefined,
      search: searchParams.get("search") || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { page, region, jobType, visaType, search } = parsed.data;

    const where: Prisma.JobPostingWhereInput = {
      status: "ACTIVE",
    };

    if (region) {
      where.region = region;
    }

    if (jobType) {
      where.jobType = jobType;
    }

    if (visaType) {
      where.visaTypes = { contains: visaType };
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    const [jobs, total] = await Promise.all([
      prisma.jobPosting.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              corporateProfile: {
                select: {
                  companyName: true,
                  logoUrl: true,
                },
              },
            },
          },
          _count: {
            select: { applications: true, bookmarks: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * ITEMS_PER_PAGE,
        take: ITEMS_PER_PAGE,
      }),
      prisma.jobPosting.count({ where }),
    ]);

    return NextResponse.json({
      jobs,
      pagination: {
        page,
        totalPages: Math.ceil(total / ITEMS_PER_PAGE),
        total,
      },
    });
  } catch (error) {
    console.error("Jobs list error:", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "로그인이 필요합니다." },
        { status: 401 }
      );
    }

    if (session.userType !== "CORPORATE") {
      return NextResponse.json(
        { error: "기업회원만 구인등록이 가능합니다." },
        { status: 403 }
      );
    }

    // Check for active posting coupon
    const activeCoupon = await prisma.coupon.findFirst({
      where: {
        userId: session.userId,
        type: { in: ["JOB_POSTING_30", "JOB_POSTING_60"] },
        status: "ACTIVE",
        expiresAt: { gt: new Date() },
      },
    });

    // Check corporate tier - REGULAR and above get free posting
    const corporateProfile = await prisma.corporateProfile.findUnique({
      where: { userId: session.userId },
    });

    if (!corporateProfile) {
      return NextResponse.json(
        { error: "기업 프로필을 먼저 작성해주세요." },
        { status: 400 }
      );
    }

    const hasFreeTier = corporateProfile.tier !== "ASSOCIATE";

    if (!activeCoupon && !hasFreeTier) {
      return NextResponse.json(
        { error: "구인등록 쿠폰이 필요합니다." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const result = jobPostingCreateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { visaTypes, expiresAt, ...rest } = result.data;

    const jobPosting = await prisma.jobPosting.create({
      data: {
        ...rest,
        visaTypes: visaTypes.join(","),
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        userId: session.userId,
      },
    });

    // If using a coupon (not free tier), mark it as used
    if (activeCoupon && !hasFreeTier) {
      await prisma.coupon.update({
        where: { id: activeCoupon.id },
        data: { status: "USED" },
      });
    }

    return NextResponse.json({ job: jobPosting }, { status: 201 });
  } catch (error) {
    console.error("Job create error:", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
