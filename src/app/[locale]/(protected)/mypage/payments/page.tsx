"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Loader2, Receipt } from "lucide-react";
import { useEffect, useState } from "react";

type Payment = {
  id: number;
  paymentType: string;
  amount: number;
  status: string;
  orderId: string;
  method: string | null;
  description: string | null;
  paidAt: string | null;
  createdAt: string;
};

const paymentTypeNames: Record<string, string> = {
  MEMBERSHIP: "멤버십",
  COUPON_POSTING: "구인 쿠폰",
  COUPON_SEEKING: "구직 쿠폰",
  CREDIT_PURCHASE: "이용권",
};

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  COMPLETED: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  FAILED: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  REFUNDED: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  CANCELLED: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};

export default function PaymentsPage() {
  const tp = useTranslations("payment");
  const tm = useTranslations("mypage");
  const tc = useTranslations("common");
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    async function loadPayments() {
      setLoading(true);
      try {
        const res = await fetch(`/api/payments?page=${page}&limit=20`);
        const data = await res.json();
        setPayments(data.payments || []);
        setTotalPages(data.pagination?.totalPages || 1);
      } catch (error) {
        console.error("Failed to load payments:", error);
      } finally {
        setLoading(false);
      }
    }
    loadPayments();
  }, [page]);

  const statusLabel = (status: string) => {
    const map: Record<string, string> = {
      PENDING: tp("pending"),
      COMPLETED: tp("completed"),
      FAILED: tp("failed"),
      REFUNDED: tp("refunded"),
      CANCELLED: tp("cancelled"),
    };
    return map[status] || status;
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{tm("payments")}</h1>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : payments.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Receipt className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">{tc("noResults")}</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Mobile view */}
          <div className="space-y-3 md:hidden">
            {payments.map((payment) => (
              <Card key={payment.id}>
                <CardContent className="py-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm">
                      {paymentTypeNames[payment.paymentType] || payment.paymentType}
                    </span>
                    <Badge className={statusColors[payment.status]}>
                      {statusLabel(payment.status)}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {payment.description || payment.orderId}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-bold">
                      {payment.amount.toLocaleString()}{tc("won")}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(payment.paidAt || payment.createdAt).toLocaleDateString("ko-KR")}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Desktop view */}
          <Card className="hidden md:block">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{tp("date")}</TableHead>
                    <TableHead>유형</TableHead>
                    <TableHead>설명</TableHead>
                    <TableHead>{tp("method")}</TableHead>
                    <TableHead className="text-right">{tp("amount")}</TableHead>
                    <TableHead>{tp("status")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell className="text-sm">
                        {new Date(payment.paidAt || payment.createdAt).toLocaleDateString("ko-KR")}
                      </TableCell>
                      <TableCell className="text-sm">
                        {paymentTypeNames[payment.paymentType] || payment.paymentType}
                      </TableCell>
                      <TableCell className="text-sm max-w-48 truncate">
                        {payment.description || payment.orderId}
                      </TableCell>
                      <TableCell className="text-sm">
                        {payment.method || "-"}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {payment.amount.toLocaleString()}{tc("won")}
                      </TableCell>
                      <TableCell>
                        <Badge className={statusColors[payment.status]}>
                          {statusLabel(payment.status)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                이전
              </Button>
              <span className="flex items-center text-sm text-muted-foreground">
                {page} / {totalPages} {tc("page")}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                다음
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
