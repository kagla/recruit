import { setRequestLocale } from "next-intl/server";
import { useTranslations, useLocale } from "next-intl";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export default async function VisaDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const page = await prisma.visaInfoPage.findUnique({
    where: { slug },
  });

  if (!page || !page.isPublished) {
    // Show a default info page for known visa types
    return <DefaultVisaInfo slug={slug} />;
  }

  const title = locale === "en" ? page.titleEn : page.titleKo;
  const content = locale === "en" ? page.contentEn : page.contentKo;

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <Link href="/visa-info">
        <Button variant="ghost" size="sm" className="mb-6 gap-1">
          <ArrowLeft className="h-4 w-4" />
          뒤로
        </Button>
      </Link>

      <Badge className="mb-4">{slug.toUpperCase()}</Badge>
      <h1 className="text-3xl font-bold mb-6">{title}</h1>
      <div
        className="prose dark:prose-invert max-w-none"
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </div>
  );
}

function DefaultVisaInfo({ slug }: { slug: string }) {
  const t = useTranslations("visa");
  const locale = useLocale();

  const visaKey = slug.toUpperCase();
  const visaInfo: Record<string, { ko: string; en: string }> = {
    E9: {
      ko: `<h2>E-9 비전문취업 비자</h2>
<p>E-9 비자는 국내에서 단순노무 분야에 취업하려는 외국인에게 발급되는 비자입니다.</p>
<h3>대상</h3><ul><li>제조업, 건설업, 농축산업, 어업, 서비스업 등</li><li>고용허가제(EPS)를 통해 입국한 외국인 근로자</li></ul>
<h3>체류기간</h3><ul><li>최초 3년, 1회 연장 시 최대 4년 10개월</li><li>성실근로자 재입국 시 4년 10개월 추가</li></ul>
<h3>필요서류</h3><ul><li>여권, 표준근로계약서</li><li>고용허가서</li><li>건강진단서</li></ul>`,
      en: `<h2>E-9 Non-Professional Employment Visa</h2>
<p>The E-9 visa is issued to foreign nationals seeking employment in simple labor fields in Korea.</p>
<h3>Eligible Fields</h3><ul><li>Manufacturing, Construction, Agriculture, Fishing, Service industries</li><li>Foreign workers entering through Employment Permit System (EPS)</li></ul>
<h3>Stay Period</h3><ul><li>Initial 3 years, up to 4 years 10 months with extension</li><li>Faithful workers: additional 4 years 10 months upon re-entry</li></ul>
<h3>Required Documents</h3><ul><li>Passport, Standard Labor Contract</li><li>Employment Permit</li><li>Health Certificate</li></ul>`,
    },
    E7: {
      ko: `<h2>E-7 특정활동 비자</h2><p>E-7 비자는 전문적인 지식, 기술 또는 기능을 가진 외국인이 국내에서 특정 활동을 하기 위해 발급받는 비자입니다.</p><h3>대상 직종</h3><ul><li>IT, 엔지니어링, 통번역, 요리 등 전문직</li><li>점수제 또는 추천제를 통한 자격 확인</li></ul>`,
      en: `<h2>E-7 Specific Activities Visa</h2><p>The E-7 visa is issued to foreigners with professional knowledge, skills, or abilities to engage in specific activities in Korea.</p><h3>Eligible Occupations</h3><ul><li>IT, Engineering, Translation, Cooking, and other professional fields</li><li>Qualification through point system or recommendation</li></ul>`,
    },
    H2: {
      ko: `<h2>H-2 방문취업 비자</h2><p>H-2 비자는 중국, 구소련 지역의 한국계 외국인(동포)에게 발급되는 방문취업 비자입니다.</p><h3>대상</h3><ul><li>외국국적동포 중 25세 이상</li><li>자유로운 구직 및 취업활동 가능</li></ul>`,
      en: `<h2>H-2 Working Visit Visa</h2><p>The H-2 visa is a working visit visa issued to ethnic Koreans from China, former Soviet Union regions.</p><h3>Eligibility</h3><ul><li>Overseas Koreans aged 25 or above</li><li>Free to seek and engage in employment</li></ul>`,
    },
    F2: {
      ko: `<h2>F-2 거주 비자</h2><p>F-2 비자는 대한민국에 장기 거주할 수 있는 자격을 가진 외국인에게 발급됩니다.</p>`,
      en: `<h2>F-2 Residence Visa</h2><p>The F-2 visa is issued to foreigners qualified for long-term residence in Korea.</p>`,
    },
    F4: {
      ko: `<h2>F-4 재외동포 비자</h2><p>F-4 비자는 재외동포에게 발급되며, 취업활동에 제한이 적은 비자입니다.</p>`,
      en: `<h2>F-4 Overseas Korean Visa</h2><p>The F-4 visa is issued to overseas Koreans with fewer employment restrictions.</p>`,
    },
    F5: {
      ko: `<h2>F-5 영주 비자</h2><p>F-5 비자는 대한민국에 영구적으로 거주할 수 있는 영주권 비자입니다.</p>`,
      en: `<h2>F-5 Permanent Residence Visa</h2><p>The F-5 visa grants permanent residence in Korea.</p>`,
    },
    F6: {
      ko: `<h2>F-6 결혼이민 비자</h2><p>F-6 비자는 대한민국 국민과 결혼한 외국인에게 발급됩니다.</p>`,
      en: `<h2>F-6 Marriage Immigration Visa</h2><p>The F-6 visa is issued to foreigners married to Korean nationals.</p>`,
    },
    D10: {
      ko: `<h2>D-10 구직 비자</h2><p>D-10 비자는 국내에서 구직활동을 하려는 외국인에게 발급되는 비자입니다.</p>`,
      en: `<h2>D-10 Job Seeking Visa</h2><p>The D-10 visa is issued to foreigners seeking employment in Korea.</p>`,
    },
  };

  const info = visaInfo[visaKey];
  if (!info) {
    notFound();
  }

  const content = locale === "en" ? info.en : info.ko;

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <Link href="/visa-info">
        <Button variant="ghost" size="sm" className="mb-6 gap-1">
          <ArrowLeft className="h-4 w-4" />
          {t("title")}
        </Button>
      </Link>

      <Badge className="mb-4">{visaKey}</Badge>
      <div
        className="prose dark:prose-invert max-w-none"
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </div>
  );
}
