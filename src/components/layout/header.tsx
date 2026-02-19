"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { LanguageToggle } from "@/components/shared/language-toggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Briefcase, Users, FileText, CreditCard } from "lucide-react";
import { useState } from "react";

interface HeaderProps {
  user?: {
    id: number;
    name: string;
    userType: string;
  } | null;
}

export function Header({ user }: HeaderProps) {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);

  const navItems = [
    { href: "/jobs" as const, label: t("jobs"), icon: Briefcase },
    { href: "/seekers" as const, label: t("seekers"), icon: Users },
    { href: "/visa-info" as const, label: t("visaInfo"), icon: FileText },
    { href: "/pricing" as const, label: t("pricing"), icon: CreditCard },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <Briefcase className="h-6 w-6 text-primary" />
          <span className="hidden sm:inline">RECRUIT</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Button variant="ghost" size="sm">
                {item.label}
              </Button>
            </Link>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1">
          <LanguageToggle />
          <ThemeToggle />

          {user ? (
            <Link href="/mypage">
              <Button variant="outline" size="sm">
                {t("mypage")}
              </Button>
            </Link>
          ) : (
            <div className="hidden sm:flex items-center gap-1">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  {tc("login")}
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="sm">{tc("signup")}</Button>
              </Link>
            </div>
          )}

          {/* Mobile Menu */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <nav className="flex flex-col gap-2 mt-8">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                  >
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-2"
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Button>
                  </Link>
                ))}

                <div className="border-t my-2" />

                {user ? (
                  <Link href="/mypage" onClick={() => setOpen(false)}>
                    <Button
                      variant="ghost"
                      className="w-full justify-start"
                    >
                      {t("mypage")}
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setOpen(false)}>
                      <Button
                        variant="ghost"
                        className="w-full justify-start"
                      >
                        {tc("login")}
                      </Button>
                    </Link>
                    <Link href="/signup" onClick={() => setOpen(false)}>
                      <Button className="w-full">{tc("signup")}</Button>
                    </Link>
                  </>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
