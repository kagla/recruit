import { setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminReportsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const now = new Date();
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const [
    thisMonthUsers,
    lastMonthUsers,
    thisMonthRevenue,
    lastMonthRevenue,
    usersByType,
    corporateByTier,
    topRegions,
  ] = await Promise.all([
    prisma.user.count({ where: { createdAt: { gte: thisMonth } } }),
    prisma.user.count({ where: { createdAt: { gte: lastMonth, lt: thisMonth } } }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: { status: "COMPLETED", createdAt: { gte: thisMonth } },
    }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: { status: "COMPLETED", createdAt: { gte: lastMonth, lt: thisMonth } },
    }),
    prisma.user.groupBy({ by: ["userType"], _count: true }),
    prisma.corporateProfile.groupBy({ by: ["tier"], _count: true }),
    prisma.jobPosting.groupBy({
      by: ["region"],
      _count: true,
      orderBy: { _count: { region: "desc" } },
      take: 10,
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">통계</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Monthly Comparison */}
        <Card>
          <CardHeader><CardTitle>월별 비교</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between text-sm">
              <span>이번 달 신규 가입</span>
              <span className="font-bold">{thisMonthUsers}명</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>지난 달 신규 가입</span>
              <span className="font-bold">{lastMonthUsers}명</span>
            </div>
            <div className="border-t pt-4">
              <div className="flex justify-between text-sm">
                <span>이번 달 매출</span>
                <span className="font-bold">{(thisMonthRevenue._sum.amount || 0).toLocaleString()}원</span>
              </div>
              <div className="flex justify-between text-sm mt-2">
                <span>지난 달 매출</span>
                <span className="font-bold">{(lastMonthRevenue._sum.amount || 0).toLocaleString()}원</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User Distribution */}
        <Card>
          <CardHeader><CardTitle>회원 유형별 분포</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {usersByType.map((item) => (
              <div key={item.userType} className="flex justify-between text-sm">
                <span>{item.userType === "INDIVIDUAL" ? "개인회원" : item.userType === "CORPORATE" ? "기업회원" : "관리자"}</span>
                <span className="font-bold">{item._count}명</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Corporate Tier Distribution */}
        <Card>
          <CardHeader><CardTitle>기업 등급별 분포</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {corporateByTier.map((item) => {
              const labels: Record<string, string> = { ASSOCIATE: "준회원", REGULAR: "정회원", SILVER: "실버", GOLD: "골드" };
              return (
                <div key={item.tier} className="flex justify-between text-sm">
                  <span>{labels[item.tier] || item.tier}</span>
                  <span className="font-bold">{item._count}개</span>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Top Regions */}
        <Card>
          <CardHeader><CardTitle>지역별 공고 수</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {topRegions.length === 0 ? (
              <p className="text-sm text-muted-foreground">데이터가 없습니다.</p>
            ) : (
              topRegions.map((item) => (
                <div key={item.region} className="flex justify-between text-sm">
                  <span>{item.region}</span>
                  <span className="font-bold">{item._count}건</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
