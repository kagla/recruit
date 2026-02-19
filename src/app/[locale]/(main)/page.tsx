import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Briefcase,
  Users,
  Building2,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <HomeContent />;
}

function HomeContent() {
  const t = useTranslations("home");
  const tc = useTranslations("common");

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/5 via-background to-primary/10 py-20 lg:py-32">
        <div className="container mx-auto px-4 text-center">
          <Badge variant="secondary" className="mb-4">
            Foreign Worker Recruitment Platform
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl whitespace-pre-line">
            {t("heroTitle")}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            {t("heroSubtitle")}
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/jobs">
              <Button size="lg" className="gap-2">
                <Briefcase className="h-5 w-5" />
                {t("findJobs")}
              </Button>
            </Link>
            <Link href="/seekers">
              <Button size="lg" variant="outline" className="gap-2">
                <Users className="h-5 w-5" />
                {t("findWorkers")}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-y bg-muted/30 py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              {
                icon: Building2,
                value: "500+",
                label: t("stats.companies"),
              },
              {
                icon: Briefcase,
                value: "1,200+",
                label: t("stats.jobs"),
              },
              {
                icon: Users,
                value: "3,000+",
                label: t("stats.seekers"),
              },
              {
                icon: CheckCircle,
                value: "800+",
                label: t("stats.matched"),
              },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <stat.icon className="h-8 w-8 mx-auto mb-2 text-primary" />
                <div className="text-3xl font-bold">{stat.value}</div>
                <div className="text-sm text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">{t("featuredJobs")}</h2>
            <Link href="/jobs">
              <Button variant="ghost" className="gap-1">
                {tc("viewAll")}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Placeholder cards */}
            {[1, 2, 3].map((i) => (
              <Card key={i} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold">
                        {i === 1
                          ? "제조업 생산직 모집"
                          : i === 2
                          ? "건설 현장 근로자"
                          : "음식점 주방 보조"}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        {i === 1
                          ? "(주)한국제조"
                          : i === 2
                          ? "(주)대한건설"
                          : "맛있는식당"}
                      </p>
                    </div>
                    <Badge variant="secondary">E-9</Badge>
                  </div>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>
                      {i === 1 ? "경기도 화성" : i === 2 ? "서울 강남" : "부산 해운대"}
                    </p>
                    <p>
                      {i === 1
                        ? "월 250만원~300만원"
                        : i === 2
                        ? "월 280만원~350만원"
                        : "월 230만원~260만원"}
                    </p>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Badge variant="outline">숙소</Badge>
                    <Badge variant="outline">식사</Badge>
                    <Badge variant="outline">4대보험</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary/5 py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold mb-4">
            {t("heroSubtitle")}
          </h2>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
            <Link href="/signup">
              <Button size="lg">{tc("signup")}</Button>
            </Link>
            <Link href="/pricing">
              <Button size="lg" variant="outline">
                {tc("viewMore")}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
