import { setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { ITEMS_PER_PAGE } from "@/lib/constants";
import type { Prisma } from "@/generated/prisma/client";
import { JobListContent } from "./job-list-content";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    page?: string;
    region?: string;
    jobType?: string;
    visaType?: string;
    search?: string;
  }>;
};

export default async function JobsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page || "1", 10) || 1);
  const region = sp.region || undefined;
  const jobType = sp.jobType || undefined;
  const visaType = sp.visaType || undefined;
  const search = sp.search || undefined;

  const session = await getSession();
  const isLoggedIn = !!session;

  // Build where clause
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

  // Fetch jobs and recommended jobs in parallel
  const [jobsResult, recommendedJobs] = await Promise.all([
    Promise.all([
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
    ]),
    prisma.jobPosting.findMany({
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
    }),
  ]);

  const [jobs, total] = jobsResult;
  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  return (
    <JobListContent
      jobs={JSON.parse(JSON.stringify(jobs))}
      recommendedJobs={JSON.parse(JSON.stringify(recommendedJobs))}
      pagination={{ page, totalPages, total }}
      filters={{ region, jobType, visaType, search }}
      isLoggedIn={isLoggedIn}
    />
  );
}
