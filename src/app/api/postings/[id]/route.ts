import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { jobPostingUpdateSchema } from "@/lib/validations/job-posting";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const { id } = await params;
    const postingId = parseInt(id);

    const posting = await prisma.jobPosting.findUnique({
      where: { id: postingId },
      include: {
        _count: { select: { applications: true } },
      },
    });

    if (!posting) {
      return NextResponse.json({ error: "공고를 찾을 수 없습니다." }, { status: 404 });
    }

    // Only owner or admin can view via this endpoint
    if (posting.userId !== session.userId && session.userType !== "ADMIN") {
      return NextResponse.json({ error: "권한이 없습니다." }, { status: 403 });
    }

    return NextResponse.json({ posting });
  } catch (error) {
    console.error("Get posting error:", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const { id } = await params;
    const postingId = parseInt(id);

    const posting = await prisma.jobPosting.findUnique({
      where: { id: postingId },
    });

    if (!posting) {
      return NextResponse.json({ error: "공고를 찾을 수 없습니다." }, { status: 404 });
    }

    if (posting.userId !== session.userId && session.userType !== "ADMIN") {
      return NextResponse.json({ error: "권한이 없습니다." }, { status: 403 });
    }

    const body = await req.json();
    const result = jobPostingUpdateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { visaTypes, ...rest } = result.data;
    const updateData: any = { ...rest };

    if (visaTypes) {
      updateData.visaTypes = Array.isArray(visaTypes) ? visaTypes.join(",") : visaTypes;
    }
    if (rest.expiresAt) {
      updateData.expiresAt = new Date(rest.expiresAt);
    }

    const updated = await prisma.jobPosting.update({
      where: { id: postingId },
      data: updateData,
    });

    return NextResponse.json({ posting: updated });
  } catch (error) {
    console.error("Update posting error:", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    const { id } = await params;
    const postingId = parseInt(id);

    const posting = await prisma.jobPosting.findUnique({
      where: { id: postingId },
    });

    if (!posting) {
      return NextResponse.json({ error: "공고를 찾을 수 없습니다." }, { status: 404 });
    }

    if (posting.userId !== session.userId && session.userType !== "ADMIN") {
      return NextResponse.json({ error: "권한이 없습니다." }, { status: 403 });
    }

    await prisma.jobPosting.delete({ where: { id: postingId } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete posting error:", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
