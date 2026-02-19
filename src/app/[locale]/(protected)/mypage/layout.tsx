"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  User,
  FileText,
  Bookmark,
  Briefcase,
  PlusCircle,
  CreditCard,
  Ticket,
  Receipt,
  Bell,
} from "lucide-react";
import { useEffect, useState } from "react";

type UserInfo = {
  id: number;
  name: string;
  userType: "INDIVIDUAL" | "CORPORATE" | "ADMIN";
};

const individualNavItems = [
  { href: "/mypage", label: "dashboard", icon: LayoutDashboard, exact: true },
  { href: "/mypage/profile", label: "profile", icon: User, exact: false },
  { href: "/mypage/applications", label: "applications", icon: FileText, exact: false },
  { href: "/mypage/bookmarks", label: "bookmarks", icon: Bookmark, exact: false },
  { href: "/mypage/coupons", label: "coupons", icon: Ticket, exact: false },
  { href: "/mypage/payments", label: "payments", icon: Receipt, exact: false },
  { href: "/mypage/notifications", label: "notifications", icon: Bell, exact: false },
] as const;

const corporateNavItems = [
  { href: "/mypage", label: "dashboard", icon: LayoutDashboard, exact: true },
  { href: "/mypage/profile", label: "profile", icon: User, exact: false },
  { href: "/mypage/postings", label: "postings", icon: Briefcase, exact: false },
  { href: "/mypage/postings/new", label: "newPosting", icon: PlusCircle, exact: false },
  { href: "/mypage/credits", label: "credits", icon: CreditCard, exact: false },
  { href: "/mypage/coupons", label: "coupons", icon: Ticket, exact: false },
  { href: "/mypage/payments", label: "payments", icon: Receipt, exact: false },
  { href: "/mypage/notifications", label: "notifications", icon: Bell, exact: false },
] as const;

export default function MyPageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations("mypage");
  const pathname = usePathname();
  const [user, setUser] = useState<UserInfo | null>(null);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setUser(data.user);
        }
      })
      .catch(() => {});
  }, []);

  const navItems =
    user?.userType === "CORPORATE" ? corporateNavItems : individualNavItems;

  const isActive = (href: string, exact: boolean) => {
    if (exact) {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar */}
        <aside className="w-full md:w-64 shrink-0">
          <div className="rounded-lg border bg-card p-4">
            <h2 className="font-bold text-lg mb-1">{t("title")}</h2>
            {user && (
              <p className="text-sm text-muted-foreground mb-4">{user.name}</p>
            )}
            <nav className="space-y-1">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive(item.href, item.exact) ? "secondary" : "ghost"}
                    className="w-full justify-start gap-2"
                    size="sm"
                  >
                    <item.icon className="h-4 w-4" />
                    {t(item.label)}
                  </Button>
                </Link>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
