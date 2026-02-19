"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { Briefcase, Loader2 } from "lucide-react";

export default function LoginPage() {
  const t = useTranslations("auth");
  const tc = useTranslations("common");
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [mode, setMode] = useState<"check" | "pin" | "sms">("check");
  const [pin, setPin] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasPin, setHasPin] = useState(false);
  const [codeSent, setCodeSent] = useState(false);

  const handleCheckPhone = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/check-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();

      if (!data.exists) {
        setError("등록되지 않은 번호입니다. 회원가입을 해주세요.");
        return;
      }

      setHasPin(data.hasPin);
      if (data.hasPin) {
        setMode("pin");
      } else {
        await sendSmsCode();
        setMode("sms");
      }
    } catch {
      setError("오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const sendSmsCode = async () => {
    const res = await fetch("/api/auth/send-sms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    setCodeSent(true);
  };

  const handleSwitchToSms = async () => {
    setLoading(true);
    setError("");
    try {
      await sendSmsCode();
      setMode("sms");
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      // If using SMS, verify first
      if (mode === "sms") {
        const verifyRes = await fetch("/api/auth/verify-sms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone, code }),
        });
        const verifyData = await verifyRes.json();
        if (!verifyRes.ok) throw new Error(verifyData.error);
      }

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          ...(mode === "pin" ? { pin } : { code }),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      router.push("/mypage");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          <Briefcase className="h-6 w-6 text-primary" />
        </div>
        <CardTitle>{t("loginTitle")}</CardTitle>
        <CardDescription>{t("loginSubtitle")}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {error && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {/* Phone Input */}
        <div className="space-y-2">
          <Label>{t("phoneNumber")}</Label>
          <Input
            placeholder={t("phonePlaceholder")}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value.replace(/[^0-9]/g, ""));
              if (mode !== "check") {
                setMode("check");
                setPin("");
                setCode("");
                setCodeSent(false);
              }
            }}
            maxLength={11}
          />
        </div>

        {mode === "check" && (
          <Button
            className="w-full"
            onClick={handleCheckPhone}
            disabled={phone.length < 10 || loading}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : null}
            {tc("next")}
          </Button>
        )}

        {mode === "pin" && (
          <>
            <div className="space-y-2">
              <Label>{t("otpPin")}</Label>
              <Input
                type="password"
                placeholder={t("enterPin")}
                value={pin}
                onChange={(e) =>
                  setPin(e.target.value.replace(/[^0-9]/g, ""))
                }
                maxLength={6}
                autoFocus
              />
            </div>

            <Button
              className="w-full"
              onClick={handleLogin}
              disabled={pin.length !== 6 || loading}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              {tc("login")}
            </Button>

            <Button
              variant="ghost"
              className="w-full"
              onClick={handleSwitchToSms}
              disabled={loading}
            >
              {t("loginWithSms")}
            </Button>
          </>
        )}

        {mode === "sms" && (
          <>
            {!codeSent && (
              <Button
                variant="outline"
                className="w-full"
                onClick={handleSwitchToSms}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                {t("sendCode")}
              </Button>
            )}

            {codeSent && (
              <>
                <div className="space-y-2">
                  <Label>{t("verificationCode")}</Label>
                  <Input
                    placeholder="000000"
                    value={code}
                    onChange={(e) =>
                      setCode(e.target.value.replace(/[^0-9]/g, ""))
                    }
                    maxLength={6}
                    autoFocus
                  />
                </div>

                <Button
                  className="w-full"
                  onClick={handleLogin}
                  disabled={code.length !== 6 || loading}
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : null}
                  {tc("login")}
                </Button>
              </>
            )}

            {hasPin && (
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => setMode("pin")}
              >
                {t("loginWithPin")}
              </Button>
            )}
          </>
        )}
      </CardContent>

      <CardFooter className="justify-center">
        <p className="text-sm text-muted-foreground">
          {t("noAccount")}{" "}
          <Link href="/signup" className="text-primary hover:underline">
            {tc("signup")}
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
