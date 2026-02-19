import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import type { Prisma } from "@/generated/prisma/client";

export async function GET() {
  try {
    const session = await getSession();

    // If not logged in or not individual, return admin-recommended jobs
    if (!session || session.userType !== "INDIVIDUAL") {
      const recommended = await prisma.jobPosting.findMany({
        where: {
          status: "ACTIVE",
          isRecommended: true,
        },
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
        take: 6,
      });

      return NextResponse.json({ jobs: recommended });
    }

    // For individual users, match based on their profile
    const profile = await prisma.individualProfile.findUnique({
      where: { userId: session.userId },
    });

    if (!profile) {
      // No profile, return admin-recommended jobs
      const recommended = await prisma.jobPosting.findMany({
        where: {
          status: "ACTIVE",
          isRecommended: true,
        },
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
        take: 6,
      });

      return NextResponse.json({ jobs: recommended });
    }

    // Build matching conditions based on profile
    const conditions: Prisma.JobPostingWhereInput[] = [];

    // Match by visa type
    if (profile.visaType) {
      conditions.push({
        visaTypes: { contains: profile.visaType },
      });
    }

    // Match by desired region
    if (profile.desiredRegion) {
      const regions = profile.desiredRegion.split(",").map((r) => r.trim());
      conditions.push({
        OR: regions.map((region) => ({ region })),
      });
    }

    // Match by desired job type
    if (profile.desiredJobType) {
      const jobTypes = profile.desiredJobType.split(",").map((j) => j.trim());
      conditions.push({
        OR: jobTypes.map((jobType) => ({ jobType })),
      });
    }

    // If no matching conditions, return admin-recommended
    if (conditions.length === 0) {
      const recommended = await prisma.jobPosting.findMany({
        where: {
          status: "ACTIVE",
          isRecommended: true,
        },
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
        take: 6,
      });

      return NextResponse.json({ jobs: recommended });
    }

    // Find matching jobs - prioritize jobs matching more conditions
    const recommended = await prisma.jobPosting.findMany({
      where: {
        status: "ACTIVE",
        OR: conditions,
      },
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
      orderBy: [{ isRecommended: "desc" }, { createdAt: "desc" }],
      take: 6,
    });

    // If fewer than 6 results, fill with admin-recommended jobs
    if (recommended.length < 6) {
      const existingIds = recommended.map((j) => j.id);
      const additional = await prisma.jobPosting.findMany({
        where: {
          status: "ACTIVE",
          isRecommended: true,
          id: { notIn: existingIds },
        },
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
        take: 6 - recommended.length,
      });

      return NextResponse.json({
        jobs: [...recommended, ...additional],
      });
    }

    return NextResponse.json({ jobs: recommended });
  } catch (error) {
    console.error("Recommended jobs error:", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
