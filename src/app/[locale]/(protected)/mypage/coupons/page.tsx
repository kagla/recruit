"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Ticket, ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";
import { PRICING } from "@/lib/constants";
import { toast } from "sonner";

type Coupon = {
  id: number;
  type: string;
  status: string;
  activatedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
};

const couponTypeNames: Record<string, string> = {
  JOB_SEEKING_30: "구직등록 30일",
  JOB_SEEKING_60: "구직등록 60일",
  JOB_POSTING_30: "구인등록 30일",
  JOB_POSTING_60: "구인등록 60일",
};

const statusColors: Record<string, string> = {
  ACTIVE: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  USED: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
  EXPIRED: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

export default function CouponsPage() {
  const tm = useTranslations("mypage");
  const tc = useTranslations("common");
  const tco = useTranslations("coupon");
  const router = useRouter();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);

  useEffect(() => {
    async function loadCoupons() {
      try {
        const res = await fetch("/api/coupons");
        const data = await res.json();
        setCoupons(data.coupons || []);
      } catch (error) {
        console.error("Failed to load coupons:", error);
      } finally {
        setLoading(false);
      }
    }
    loadCoupons();
  }, []);

  const handlePurchase = async (couponType: string) => {
    setPurchasing(couponType);
    try {
      const res = await fetch("/api/coupons/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ couponType }),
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

  const statusLabel = (status: string) => {
    const map: Record<string, string> = {
      ACTIVE: tco("active"),
      USED: tco("used"),
      EXPIRED: tco("expired"),
    };
    return map[status] || status;
  };

  const couponOptions = Object.entries(PRICING.coupon).map(([key, price]) => ({
    type: key,
    name: couponTypeNames[key] || key,
    price,
  }));

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">{tm("coupons")}</h1>
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{tm("coupons")}</h1>

      {/* Purchase Options */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <ShoppingCart className="h-4 w-4" />
            {tm("purchaseCoupons")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {couponOptions.map((option) => (
              <Card key={option.type} className="border-2 hover:border-primary/50 transition-colors">
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{option.name}</h3>
                      <p className="text-lg font-bold text-primary">
                        {option.price.toLocaleString()}{tc("won")}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handlePurchase(option.type)}
                      disabled={purchasing !== null}
                    >
                      {purchasing === option.type ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "구매"
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* My Coupons */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Ticket className="h-4 w-4" />
            보유 쿠폰
          </CardTitle>
        </CardHeader>
        <CardContent>
          {coupons.length === 0 ? (
            <p className="text-center text-muted-foreground py-6">
              {tc("noResults")}
            </p>
          ) : (
            <div className="space-y-3">
              {coupons.map((coupon) => (
                <div
                  key={coupon.id}
                  className="flex items-center justify-between p-3 rounded-lg border"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        {couponTypeNames[coupon.type] || coupon.type}
                      </span>
                      <Badge className={statusColors[coupon.status]}>
                        {statusLabel(coupon.status)}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">
                      {coupon.activatedAt && (
                        <span>
                          활성화: {new Date(coupon.activatedAt).toLocaleDateString("ko-KR")}
                        </span>
                      )}
                      {coupon.expiresAt && (
                        <span className="ml-3">
                          만료: {new Date(coupon.expiresAt).toLocaleDateString("ko-KR")}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
