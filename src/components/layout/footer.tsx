import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Briefcase } from "lucide-react";

export function Footer() {
  const t = useTranslations("footer");
  const tn = useTranslations("nav");

  return (
    <footer className="border-t bg-muted/50">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-bold text-lg">
              <Briefcase className="h-5 w-5 text-primary" />
              RECRUIT
            </div>
            <p className="text-sm text-muted-foreground">{t("company")}</p>
          </div>

          {/* Links */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm">{tn("home")}</h4>
            <nav className="flex flex-col gap-2 text-sm text-muted-foreground">
              <Link href="/jobs" className="hover:text-foreground transition-colors">
                {tn("jobs")}
              </Link>
              <Link href="/seekers" className="hover:text-foreground transition-colors">
                {tn("seekers")}
              </Link>
              <Link href="/visa-info" className="hover:text-foreground transition-colors">
                {tn("visaInfo")}
              </Link>
              <Link href="/pricing" className="hover:text-foreground transition-colors">
                {tn("pricing")}
              </Link>
            </nav>
          </div>

          {/* Legal */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm">{t("contact")}</h4>
            <nav className="flex flex-col gap-2 text-sm text-muted-foreground">
              <Link href="/terms" className="hover:text-foreground transition-colors">
                {t("terms")}
              </Link>
              <Link href="/privacy" className="hover:text-foreground transition-colors">
                {t("privacy")}
              </Link>
            </nav>
          </div>
        </div>

        <div className="border-t mt-8 pt-4 text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} RECRUIT. {t("copyright")}
        </div>
      </div>
    </footer>
  );
}
