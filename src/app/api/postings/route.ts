import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { jobPostingCreateSchema } from "@/lib/validations/job-posting";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    if (session.userType !== "CORPORATE") {
      return NextResponse.json({ error: "기업회원만 공고를 등록할 수 있습니다." }, { status: 403 });
    }

    const body = await req.json();
    const result = jobPostingCreateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { visaTypes, ...rest } = result.data;

    const posting = await prisma.jobPosting.create({
      data: {
        ...rest,
        visaTypes: Array.isArray(visaTypes) ? visaTypes.join(",") : visaTypes,
        expiresAt: rest.expiresAt ? new Date(rest.expiresAt) : null,
        userId: session.userId,
      },
    });

    return NextResponse.json({ posting }, { status: 201 });
  } catch (error) {
    console.error("Create posting error:", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
