import { setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { notFound } from "next/navigation";
import { JobDetailContent } from "./job-detail-content";

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function JobDetailPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const jobId = parseInt(id, 10);
  if (isNaN(jobId)) {
    notFound();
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

  if (!job || (job.status !== "ACTIVE" && job.status !== "CLOSED")) {
    notFound();
  }

  // Increment view count
  await prisma.jobPosting.update({
    where: { id: jobId },
    data: { viewCount: { increment: 1 } },
  });

  // Check session and user state
  const session = await getSession();
  let isBookmarked = false;
  let hasApplied = false;
  let isSeeker = false;
  let isOwner = false;

  if (session) {
    isOwner = session.userId === job.userId;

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

  const serializedJob = JSON.parse(JSON.stringify(job));

  return (
    <JobDetailContent
      job={serializedJob}
      isLoggedIn={!!session}
      userType={session?.userType || null}
      isBookmarked={isBookmarked}
      hasApplied={hasApplied}
      isSeeker={isSeeker}
      isOwner={isOwner}
    />
  );
}
