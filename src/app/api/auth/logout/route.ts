import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, deleteSession } from "@/lib/session";

export async function POST() {
  try {
    const session = await getSession();

    if (session) {
      await prisma.session.delete({
        where: { id: session.sessionId },
      }).catch(() => {});
    }

    await deleteSession();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Logout error:", error);
    await deleteSession();
    return NextResponse.json({ success: true });
  }
}
