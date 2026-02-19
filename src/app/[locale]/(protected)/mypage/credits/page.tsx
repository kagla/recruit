"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, CreditCard, ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";
import { PRICING } from "@/lib/constants";
import { toast } from "sonner";

type Transaction = {
  id: number;
  amount: number;
  type: string;
  description: string | null;
  createdAt: string;
};

type CreditData = {
  balance: number;
  transactions: Transaction[];
};

export default function CreditsPage() {
  const tm = useTranslations("mypage");
  const tc = useTranslations("common");
  const tcr = useTranslations("credit");
  const router = useRouter();
  const [data, setData] = useState<CreditData | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [isMembership, setIsMembership] = useState(false);

  useEffect(() => {
    async function loadCredits() {
      try {
        const res = await fetch("/api/credits");
        const creditData = await res.json();
        setData(creditData);

        // Check if corporate member
        const sessionRes = await fetch("/api/auth/session");
        const sessionData = await sessionRes.json();
        if (sessionData.user?.userType === "CORPORATE") {
          const profileRes = await fetch("/api/profiles/corporate");
          const profileData = await profileRes.json();
          setIsMembership(
            profileData.profile?.tier &&
            profileData.profile.tier !== "ASSOCIATE"
          );
        }
      } catch (error) {
        console.error("Failed to load credits:", error);
      } finally {
        setLoading(false);
      }
    }
    loadCredits();
  }, []);

  const handlePurchase = async (creditAmount: string) => {
    setPurchasing(creditAmount);
    try {
      const res = await fetch("/api/credits/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ creditAmount, isMembership }),
      });

      const result = await res.json();

      if (res.ok && result.orderId) {
        const params = new URLSearchParams({
          orderId: result.orderId,
          amount: result.amount.toString(),
          orderName: result.orderName,
        });
        router.push(`/payment/checkout?${params}`);
      } else {
        toast.error(result.error || "오류가 발생했습니다.");
      }
    } catch {
      toast.error("서버 오류가 발생했습니다.");
    } finally {
      setPurchasing(null);
    }
  };

  const creditPacks = [
    { amount: "10", label: tcr("pack10") },
    { amount: "20", label: tcr("pack20") },
    { amount: "30", label: tcr("pack30") },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">{tm("credits")}</h1>
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{tm("credits")}</h1>

      {/* Balance */}
      <Card>
        <CardContent className="py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <CreditCard className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{tcr("balance")}</p>
                <p className="text-3xl font-bold">{data?.balance || 0}<span className="text-base font-normal text-muted-foreground ml-1">회</span></p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Purchase Options */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <ShoppingCart className="h-4 w-4" />
            {tm("purchaseCredits")}
          </CardTitle>
          {isMembership && (
            <Badge variant="secondary" className="w-fit">멤버십 할인 적용</Badge>
          )}
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {creditPacks.map((pack) => {
              const priceTable = isMembership
                ? PRICING.credit.membership
                : PRICING.credit.general;
              const price = priceTable[parseInt(pack.amount) as keyof typeof priceTable];

              return (
                <Card key={pack.amount} className="border-2 hover:border-primary/50 transition-colors">
                  <CardContent className="py-6 text-center">
                    <h3 className="font-bold text-lg mb-1">{pack.label}</h3>
                    <p className="text-2xl font-bold text-primary mb-3">
                      {price.toLocaleString()}<span className="text-sm font-normal">{tc("won")}</span>
                    </p>
                    <p className="text-sm text-muted-foreground mb-4">
                      {Math.round(price / parseInt(pack.amount)).toLocaleString()}{tc("won")}/회
                    </p>
                    <Button
                      className="w-full"
                      onClick={() => handlePurchase(pack.amount)}
                      disabled={purchasing !== null}
                    >
                      {purchasing === pack.amount ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "구매하기"
                      )}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {!isMembership && (
            <p className="text-xs text-muted-foreground mt-4 text-center">
              멤버십 회원은 할인된 가격으로 구매할 수 있습니다.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{tcr("history")}</CardTitle>
        </CardHeader>
        <CardContent>
          {!data?.transactions || data.transactions.length === 0 ? (
            <p className="text-center text-muted-foreground py-6">
              {tc("noResults")}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>일시</TableHead>
                  <TableHead>구분</TableHead>
                  <TableHead>내용</TableHead>
                  <TableHead className="text-right">수량</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.transactions.map((tx) => (
                  <TableRow key={tx.id}>
                    <TableCell className="text-sm">
                      {new Date(tx.createdAt).toLocaleDateString("ko-KR")}
                    </TableCell>
                    <TableCell>
                      <Badge variant={tx.amount > 0 ? "default" : "secondary"}>
                        {tx.type === "PURCHASE" ? "구매" : "사용"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {tx.description || "-"}
                    </TableCell>
                    <TableCell className={`text-right font-medium ${tx.amount > 0 ? "text-green-600" : "text-red-600"}`}>
                      {tx.amount > 0 ? `+${tx.amount}` : tx.amount}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
