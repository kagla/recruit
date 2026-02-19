"use client";

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/i18n/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

export default function PaymentSuccessPage() {
  const t = useTranslations("payment");
  const tc = useTranslations("common");
  const searchParams = useSearchParams();
  const router = useRouter();

  const paymentKey = searchParams.get("paymentKey") || "";
  const orderId = searchParams.get("orderId") || "";
  const amount = parseInt(searchParams.get("amount") || "0");

  const [confirming, setConfirming] = useState(true);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!paymentKey || !orderId || !amount) {
      setConfirming(false);
      setError("잘못된 결제 정보입니다.");
      return;
    }

    async function confirmPayment() {
      try {
        const res = await fetch("/api/payments/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paymentKey, orderId, amount }),
        });

        const data = await res.json();

        if (res.ok && data.success) {
          setConfirmed(true);
        } else {
          setError(data.error || "결제 확인에 실패했습니다.");
        }
      } catch {
        setError("결제 확인 중 오류가 발생했습니다.");
      } finally {
        setConfirming(false);
      }
    }

    confirmPayment();
  }, [paymentKey, orderId, amount]);

  if (confirming) {
    return (
      <div className="container mx-auto max-w-lg py-24 px-4">
        <Card>
          <CardContent className="py-16 text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <h2 className="text-lg font-semibold">결제 확인 중...</h2>
            <p className="text-muted-foreground mt-2">잠시만 기다려주세요.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto max-w-lg py-24 px-4">
        <Card>
          <CardContent className="py-16 text-center">
            <div className="h-12 w-12 rounded-full bg-red-100 dark:bg-red-950 flex items-center justify-center mx-auto mb-4">
              <span className="text-red-600 text-2xl font-bold">!</span>
            </div>
            <h2 className="text-lg font-semibold">{t("fail")}</h2>
            <p className="text-muted-foreground mt-2">{error}</p>
            <div className="flex gap-2 justify-center mt-6">
              <Button variant="outline" onClick={() => router.push("/mypage")}>
                {tc("back")}
              </Button>
              <Button onClick={() => router.push("/mypage/payments")}>
                {t("paymentHistory")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-lg py-24 px-4">
      <Card>
        <CardContent className="py-16 text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold">{t("success")}</h2>
          <p className="text-muted-foreground mt-2">
            주문번호: {orderId}
          </p>
          <p className="text-muted-foreground">
            결제금액: {amount.toLocaleString()}원
          </p>
          {confirmed && (
            <div className="flex gap-2 justify-center mt-6">
              <Button variant="outline" onClick={() => router.push("/mypage")}>
                마이페이지
              </Button>
              <Button onClick={() => router.push("/mypage/payments")}>
                {t("paymentHistory")}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
