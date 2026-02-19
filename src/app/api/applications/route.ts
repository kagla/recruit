import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const status = searchParams.get("status");
    const postingId = searchParams.get("postingId");
    const skip = (page - 1) * limit;

    if (session.userType === "INDIVIDUAL") {
      // Individual: my applications
      const where: Record<string, unknown> = { userId: session.userId };
      if (status) where.status = status;

      const [applications, total] = await Promise.all([
        prisma.application.findMany({
          where,
          include: {
            jobPosting: {
              select: {
                id: true,
                title: true,
                region: true,
                jobType: true,
                status: true,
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
          skip,
          take: limit,
        }),
        prisma.application.count({ where }),
      ]);

      return NextResponse.json({
        applications,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      });
    } else if (session.userType === "CORPORATE") {
      // Corporate: applications to my postings
      const where: Record<string, unknown> = {
        jobPosting: { userId: session.userId },
      };
      if (status) where.status = status;
      if (postingId) where.jobPostingId = parseInt(postingId);

      const [applications, total] = await Promise.all([
        prisma.application.findMany({
          where,
          include: {
            user: {
              select: {
                id: true,
                name: true,
                phone: true,
                individualProfile: {
                  select: {
                    nationality: true,
                    visaType: true,
                    koreanLevel: true,
                  },
                },
              },
            },
            jobPosting: {
              select: {
                id: true,
                title: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
          skip,
          take: limit,
        }),
        prisma.application.count({ where }),
      ]);

      return NextResponse.json({
        applications,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      });
    }

    return NextResponse.json({ error: "권한이 없습니다." }, { status: 403 });
  } catch (error) {
    console.error("Application list error:", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
