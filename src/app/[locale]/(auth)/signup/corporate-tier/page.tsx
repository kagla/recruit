"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle } from "lucide-react";
import { PRICING } from "@/lib/constants";
import { useState } from "react";

const TIERS = [
  {
    key: "ASSOCIATE",
    freeViews: 0,
    features: ["기본 기능"],
  },
  {
    key: "REGULAR",
    freeViews: 10,
    features: ["구인등록 무료", "지원자 이력서 무료 열람", "구직자 이력서 10회 무료 열람"],
  },
  {
    key: "SILVER",
    freeViews: 20,
    features: ["정회원 혜택 포함", "구직자 이력서 20회 무료 열람", "우선 추천 기능"],
  },
  {
    key: "GOLD",
    freeViews: 50,
    features: ["실버 혜택 포함", "구직자 이력서 50회 무료 열람", "프리미엄 지원", "전용 상담"],
  },
] as const;

export default function CorporateTierPage() {
  const t = useTranslations("membership");
  const tc = useTranslations("common");
  const router = useRouter();
  const [selected, setSelected] = useState<string>("ASSOCIATE");
  const [loading, setLoading] = useState(false);

  const handleSelect = async () => {
    if (selected === "ASSOCIATE") {
      router.push("/mypage/profile");
      return;
    }

    setLoading(true);
    try {
      // Create payment order for membership
      const price =
        PRICING.membership[selected as keyof typeof PRICING.membership];
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentType: "MEMBERSHIP",
          amount: price,
          description: `${t(selected.toLowerCase() as "associate" | "regular" | "silver" | "gold")} 멤버십`,
          metadata: { tier: selected },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Redirect to payment checkout
      router.push(
        `/payment/checkout?orderId=${data.orderId}&amount=${price}&orderName=${encodeURIComponent(data.description || "멤버십 결제")}`
      );
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl px-4">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold">{t("selectTier")}</h1>
        <p className="mt-2 text-muted-foreground">
          나중에 마이페이지에서 변경할 수 있습니다
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TIERS.map((tier) => {
          const price =
            PRICING.membership[tier.key as keyof typeof PRICING.membership];
          const isSelected = selected === tier.key;

          return (
            <Card
              key={tier.key}
              className={`cursor-pointer transition-all hover:-translate-y-0.5 ${
                isSelected
                  ? "border-primary ring-2 ring-primary/20"
                  : "hover:border-muted-foreground/30"
              }`}
              onClick={() => setSelected(tier.key)}
            >
              <CardHeader className="text-center pb-3">
                {tier.key === "GOLD" && (
                  <Badge className="mx-auto mb-2 bg-yellow-500">추천</Badge>
                )}
                <CardTitle className="text-lg">
                  {t(tier.key.toLowerCase() as "associate" | "regular" | "silver" | "gold")}
                </CardTitle>
                <div className="text-2xl font-bold">
                  {price === 0
                    ? tc("free")
                    : `${price.toLocaleString()}원`}
                </div>
                {price > 0 && (
                  <span className="text-xs text-muted-foreground">
                    {t("perYear")}
                  </span>
                )}
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 mt-0.5 text-green-500 shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="flex justify-center mt-8 gap-4">
        <Button
          size="lg"
          onClick={handleSelect}
          disabled={loading}
        >
          {selected === "ASSOCIATE"
            ? "무료로 시작하기"
            : `${PRICING.membership[selected as keyof typeof PRICING.membership].toLocaleString()}원 결제하기`}
        </Button>
      </div>
    </div>
  );
}
