import { setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminPricingPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const plans = await prisma.pricingPlan.findMany({
    orderBy: [{ type: "asc" }, { sortOrder: "asc" }],
  });

  const grouped = plans.reduce(
    (acc, plan) => {
      const group = acc[plan.type] || [];
      group.push(plan);
      acc[plan.type] = group;
      return acc;
    },
    {} as Record<string, typeof plans>
  );

  const typeLabels: Record<string, string> = {
    membership: "멤버십",
    coupon: "쿠폰",
    credit_membership: "이용권 (멤버십)",
    credit_general: "이용권 (일반)",
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">요금제 관리</h1>

      {Object.entries(grouped).map(([type, items]) => (
        <Card key={type}>
          <CardHeader>
            <CardTitle>{typeLabels[type] || type}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="p-3 text-left font-medium">이름</th>
                  <th className="p-3 text-left font-medium">이름(한국어)</th>
                  <th className="p-3 text-left font-medium">가격</th>
                  <th className="p-3 text-left font-medium">기간/수량</th>
                  <th className="p-3 text-left font-medium">상태</th>
                </tr>
              </thead>
              <tbody>
                {items.map((plan) => (
                  <tr key={plan.id} className="border-b hover:bg-muted/30">
                    <td className="p-3">{plan.name}</td>
                    <td className="p-3">{plan.nameKo}</td>
                    <td className="p-3 font-medium">
                      {plan.price === 0 ? "무료" : `${plan.price.toLocaleString()}원`}
                    </td>
                    <td className="p-3 text-muted-foreground">
                      {plan.duration ? `${plan.duration}일` : ""}
                      {plan.credits ? `${plan.credits}회` : ""}
                    </td>
                    <td className="p-3">
                      <Badge variant={plan.isActive ? "default" : "secondary"}>
                        {plan.isActive ? "활성" : "비활성"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
