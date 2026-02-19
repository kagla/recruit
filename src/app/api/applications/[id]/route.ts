import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { updateApplicationSchema } from "@/lib/validations/payment";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
    }

    if (session.userType !== "CORPORATE") {
      return NextResponse.json(
        { error: "기업회원만 지원 상태를 변경할 수 있습니다." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const applicationId = parseInt(id);

    if (isNaN(applicationId)) {
      return NextResponse.json({ error: "유효하지 않은 ID입니다." }, { status: 400 });
    }

    const body = await req.json();
    const result = updateApplicationSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    // Verify ownership
    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        jobPosting: { select: { userId: true } },
      },
    });

    if (!application) {
      return NextResponse.json({ error: "지원 정보를 찾을 수 없습니다." }, { status: 404 });
    }

    if (application.jobPosting.userId !== session.userId) {
      return NextResponse.json({ error: "권한이 없습니다." }, { status: 403 });
    }

    const { status, interviewDate, interviewNote, rejectReason } = result.data;

    const updateData: Record<string, unknown> = { status };

    if (status === "INTERVIEW" && interviewDate) {
      updateData.interviewDate = new Date(interviewDate);
    }
    if (interviewNote) {
      updateData.interviewNote = interviewNote;
    }
    if (status === "REJECTED" && rejectReason) {
      updateData.rejectReason = rejectReason;
    }

    const updated = await prisma.application.update({
      where: { id: applicationId },
      data: updateData,
    });

    // Create notification for the applicant
    const statusMessages: Record<string, string> = {
      REVIEWED: "지원서가 검토되었습니다.",
      ACCEPTED: "축하합니다! 합격하셨습니다.",
      REJECTED: "불합격 통보입니다.",
      INTERVIEW: "면접이 예정되었습니다.",
    };

    await prisma.notification.create({
      data: {
        userId: application.userId,
        title: "지원 상태 변경",
        message: statusMessages[status] || "지원 상태가 변경되었습니다.",
        type: "APPLICATION",
        link: `/mypage/applications`,
      },
    });

    return NextResponse.json({ success: true, application: updated });
  } catch (error) {
    console.error("Application update error:", error);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
