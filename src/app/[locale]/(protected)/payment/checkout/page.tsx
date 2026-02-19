"use client";

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/i18n/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CreditCard, Loader2, ShieldCheck } from "lucide-react";
import { useState, useEffect } from "react";

declare global {
  interface Window {
    TossPayments?: (clientKey: string) => {
      requestPayment: (method: string, params: Record<string, unknown>) => Promise<void>;
    };
  }
}

export default function CheckoutPage() {
  const t = useTranslations("payment");
  const tc = useTranslations("common");
  const searchParams = useSearchParams();
  const router = useRouter();

  const orderId = searchParams.get("orderId") || "";
  const amount = parseInt(searchParams.get("amount") || "0");
  const orderName = searchParams.get("orderName") || "";

  const [loading, setLoading] = useState(false);
  const [sdkLoaded, setSdkLoaded] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"CARD" | "TRANSFER" | "VIRTUAL_ACCOUNT">("CARD");

  const clientKey = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY || "test_ck_D5GePWvyJnrK0W0k6q8gLzN97Eoq";

  useEffect(() => {
    // Try to load Toss Payments SDK
    const script = document.createElement("script");
    script.src = "https://js.tosspayments.com/v1/payment";
    script.onload = () => setSdkLoaded(true);
    script.onerror = () => setSdkLoaded(false);
    document.head.appendChild(script);

    return () => {
      if (document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, []);

  if (!orderId || !amount) {
    return (
      <div className="container mx-auto max-w-lg py-12 px-4">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">잘못된 결제 정보입니다.</p>
            <Button className="mt-4" onClick={() => router.push("/mypage")}>
              {tc("back")}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handlePayment = async () => {
    setLoading(true);

    try {
      if (sdkLoaded && window.TossPayments) {
        // Use real Toss Payments SDK
        const tossPayments = window.TossPayments(clientKey);
        await tossPayments.requestPayment("카드", {
          amount,
          orderId,
          orderName,
          successUrl: `${window.location.origin}/payment/success`,
          failUrl: `${window.location.origin}/payment/fail`,
        });
      } else {
        // Mock payment flow for development
        const mockPaymentKey = `mock_pk_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        const successUrl = new URL("/payment/success", window.location.origin);
        successUrl.searchParams.set("paymentKey", mockPaymentKey);
        successUrl.searchParams.set("orderId", orderId);
        successUrl.searchParams.set("amount", amount.toString());
        router.push(successUrl.pathname + successUrl.search);
      }
    } catch (error: any) {
      // User cancelled the payment - not an error
      if (error?.code === "USER_CANCEL" || error?.message?.includes("취소")) {
        setLoading(false);
        return;
      }
      console.error("Payment error:", error);
      const failUrl = new URL("/payment/fail", window.location.origin);
      failUrl.searchParams.set("code", error?.code || "PAYMENT_ERROR");
      failUrl.searchParams.set("message", error?.message || "결제 처리 중 오류가 발생했습니다.");
      router.push(failUrl.pathname + failUrl.search);
    } finally {
      setLoading(false);
    }
  };

  const methods = [
    { value: "CARD" as const, label: "신용/체크카드" },
    { value: "TRANSFER" as const, label: "계좌이체" },
    { value: "VIRTUAL_ACCOUNT" as const, label: "가상계좌" },
  ];

  return (
    <div className="container mx-auto max-w-lg py-12 px-4">
      <h1 className="text-2xl font-bold mb-6">{t("checkout")}</h1>

      <div className="space-y-4">
        {/* Order Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">주문 정보</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">상품명</span>
              <span className="font-medium">{orderName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">주문번호</span>
              <span className="text-sm font-mono">{orderId}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-lg font-bold">
              <span>{t("amount")}</span>
              <span>{amount.toLocaleString()}{tc("won")}</span>
            </div>
          </CardContent>
        </Card>

        {/* Payment Method */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("method")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2">
              {methods.map((method) => (
                <Button
                  key={method.value}
                  variant={paymentMethod === method.value ? "default" : "outline"}
                  size="sm"
                  className="w-full"
                  onClick={() => setPaymentMethod(method.value)}
                >
                  {method.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Payment Button */}
        <Button
          className="w-full h-12 text-base"
          onClick={handlePayment}
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              처리중...
            </>
          ) : (
            <>
              <CreditCard className="h-4 w-4 mr-2" />
              {amount.toLocaleString()}{tc("won")} {t("checkout")}
            </>
          )}
        </Button>

        {/* Security Notice */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground justify-center">
          <ShieldCheck className="h-3 w-3" />
          <span>안전한 결제를 위해 TossPayments를 사용합니다</span>
        </div>

        {!sdkLoaded && (
          <p className="text-xs text-center text-orange-500">
            테스트 모드: Toss SDK를 불러올 수 없어 모의 결제로 진행됩니다.
          </p>
        )}
      </div>
    </div>
  );
}
