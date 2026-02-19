import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { seekerFilterSchema } from "@/lib/validations/profile";
import { ITEMS_PER_PAGE } from "@/lib/constants";
import type { Prisma } from "@/generated/prisma/client";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const params = Object.fromEntries(searchParams.entries());
    const result = seekerFilterSchema.safeParse(params);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { page, region, jobType, visaType, nationality } = result.data;
    const skip = (page - 1) * ITEMS_PER_PAGE;

    // Build where clause
    const where: Prisma.IndividualProfileWhereInput = {
      isSeekingActive: true,
    };

    if (region) {
      where.desiredRegion = region;
    }

    if (jobType) {
      where.desiredJobType = jobType;
    }

    if (visaType) {
      where.visaType = visaType as any;
    }

    if (nationality) {
      where.nationality = { contains: nationality };
    }

    const [seekers, total] = await Promise.all([
      prisma.individualProfile.findMany({
        where,
        select: {
          id: true,
          nationality: true,
          gender: true,
          visaType: true,
          desiredRegion: true,
          desiredJobType: true,
          koreanLevel: true,
          desiredSalary: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              name: true,
              profileImage: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: ITEMS_PER_PAGE,
      }),
      prisma.individualProfile.count({ where }),
    ]);

    // Only return basic info (name initial, not full name)
    const sanitizedSeekers = seekers.map((s) => ({
      id: s.id,
      userId: s.user.id,
      nameInitial: s.user.name ? s.user.name.charAt(0) + "**" : "**",
      nationality: s.nationality,
      gender: s.gender,
      visaType: s.visaType,
      desiredRegion: s.desiredRegion,
      desiredJobType: s.desiredJobType,
      koreanLevel: s.koreanLevel,
      desiredSalary: s.desiredSalary,
      profileImage: s.user.profileImage,
      createdAt: s.createdAt,
    }));

    return NextResponse.json({
      seekers: sanitizedSeekers,
      pagination: {
        page,
        totalPages: Math.ceil(total / ITEMS_PER_PAGE),
        total,
      },
    });
  } catch (error) {
    console.error("Get seekers error:", error);
    return NextResponse.json(
      { error: "서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
