import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, ArrowRight } from "lucide-react";

const VISA_ITEMS = [
  { key: "E9", color: "bg-blue-500/10 text-blue-600" },
  { key: "E7", color: "bg-green-500/10 text-green-600" },
  { key: "H2", color: "bg-purple-500/10 text-purple-600" },
  { key: "F2", color: "bg-orange-500/10 text-orange-600" },
  { key: "F4", color: "bg-teal-500/10 text-teal-600" },
  { key: "F5", color: "bg-red-500/10 text-red-600" },
  { key: "F6", color: "bg-pink-500/10 text-pink-600" },
  { key: "D10", color: "bg-indigo-500/10 text-indigo-600" },
] as const;

type Props = { params: Promise<{ locale: string }> };

export default async function VisaInfoPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <VisaInfoContent />;
}

function VisaInfoContent() {
  const t = useTranslations("visa");

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <FileText className="h-10 w-10 mx-auto mb-4 text-primary" />
        <h1 className="text-3xl font-bold">{t("title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {VISA_ITEMS.map((visa) => (
          <Link key={visa.key} href={`/visa-info/${visa.key.toLowerCase()}`}>
            <Card className="hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer h-full">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <Badge className={visa.color} variant="secondary">
                    {visa.key}
                  </Badge>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <CardTitle className="text-lg">
                  {t(visa.key as string)}
                </CardTitle>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
