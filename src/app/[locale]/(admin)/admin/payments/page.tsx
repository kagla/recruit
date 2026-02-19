import { setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string; status?: string }>;
};

export default async function AdminPaymentsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const page = parseInt(sp.page || "1");
  const perPage = 20;

  const [payments, total, revenue] = await Promise.all([
    prisma.payment.findMany({
      skip: (page - 1) * perPage,
      take: perPage,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true, phone: true } } },
    }),
    prisma.payment.count(),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: { status: "COMPLETED" },
    }),
  ]);

  const totalPages = Math.ceil(total / perPage);

  const typeLabels: Record<string, string> = {
    MEMBERSHIP: "멤버십",
    COUPON_POSTING: "구인쿠폰",
    COUPON_SEEKING: "구직쿠폰",
    CREDIT_PURCHASE: "이용권",
  };

  const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    COMPLETED: "default",
    PENDING: "outline",
    FAILED: "destructive",
    REFUNDED: "secondary",
    CANCELLED: "secondary",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">결제 관리</h1>
        <div className="text-right">
          <div className="text-sm text-muted-foreground">총 매출</div>
          <div className="text-xl font-bold">
            {(revenue._sum.amount || 0).toLocaleString()}원
          </div>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="p-3 text-left font-medium">ID</th>
                  <th className="p-3 text-left font-medium">회원</th>
                  <th className="p-3 text-left font-medium">유형</th>
                  <th className="p-3 text-left font-medium">금액</th>
                  <th className="p-3 text-left font-medium">상태</th>
                  <th className="p-3 text-left font-medium">결제수단</th>
                  <th className="p-3 text-left font-medium">결제일</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id} className="border-b hover:bg-muted/30">
                    <td className="p-3">{payment.id}</td>
                    <td className="p-3">
                      <div className="font-medium">{payment.user.name}</div>
                      <div className="text-xs text-muted-foreground">{payment.user.phone}</div>
                    </td>
                    <td className="p-3">{typeLabels[payment.paymentType] || payment.paymentType}</td>
                    <td className="p-3 font-medium">{payment.amount.toLocaleString()}원</td>
                    <td className="p-3">
                      <Badge variant={statusVariant[payment.status] || "outline"}>
                        {payment.status}
                      </Badge>
                    </td>
                    <td className="p-3 text-muted-foreground">{payment.method || "-"}</td>
                    <td className="p-3 text-muted-foreground">
                      {new Date(payment.createdAt).toLocaleDateString("ko")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => i + 1).map((p) => (
            <Link key={p} href={`/admin/payments?page=${p}`}>
              <Button variant={p === page ? "default" : "outline"} size="sm">{p}</Button>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
