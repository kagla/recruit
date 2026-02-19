"use client";

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/i18n/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XCircle } from "lucide-react";

export default function PaymentFailPage() {
  const t = useTranslations("payment");
  const tc = useTranslations("common");
  const searchParams = useSearchParams();
  const router = useRouter();

  const errorCode = searchParams.get("code") || "UNKNOWN";
  const errorMessage = searchParams.get("message") || "결제에 실패했습니다.";

  return (
    <div className="container mx-auto max-w-lg py-24 px-4">
      <Card>
        <CardContent className="py-16 text-center">
          <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold">{t("fail")}</h2>
          <p className="text-muted-foreground mt-2">{errorMessage}</p>
          <p className="text-xs text-muted-foreground mt-1">
            오류코드: {errorCode}
          </p>
          <div className="flex gap-2 justify-center mt-6">
            <Button variant="outline" onClick={() => router.push("/mypage")}>
              {tc("back")}
            </Button>
            <Button onClick={() => router.back()}>
              {t("tryAgain")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
