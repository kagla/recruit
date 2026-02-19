import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  // Verify session is still valid in DB
  const dbSession = await prisma.session.findUnique({
    where: { id: session.sessionId },
  });

  if (!dbSession || dbSession.expiresAt < new Date()) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, userType: true, isActive: true },
  });

  if (!user || !user.isActive) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header user={{ id: user.id, name: user.name, userType: user.userType }} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
