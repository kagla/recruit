import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  CreditCard,
  FileText,
  BarChart3,
  Settings,
  ArrowLeft,
} from "lucide-react";

const adminNavItems = [
  { href: "/admin" as const, label: "대시보드", icon: LayoutDashboard },
  { href: "/admin/users" as const, label: "회원 관리", icon: Users },
  { href: "/admin/postings" as const, label: "공고 관리", icon: Briefcase },
  { href: "/admin/payments" as const, label: "결제 관리", icon: CreditCard },
  { href: "/admin/content/visa-info" as const, label: "콘텐츠", icon: FileText },
  { href: "/admin/reports" as const, label: "통계", icon: BarChart3 },
  { href: "/admin/settings" as const, label: "설정", icon: Settings },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session || session.userType !== "ADMIN") {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { name: true },
  });

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-muted/30">
        <div className="p-4 border-b">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-1 mb-2">
              <ArrowLeft className="h-4 w-4" />
              사이트로 돌아가기
            </Button>
          </Link>
          <h2 className="font-bold text-lg">관리자</h2>
          <p className="text-sm text-muted-foreground">{user?.name}</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {adminNavItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Button
                variant="ghost"
                className="w-full justify-start gap-2"
                size="sm"
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Button>
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
