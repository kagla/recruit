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
import { Briefcase, User, Building2, Loader2 } from "lucide-react";

export default function SignupPage() {
  const t = useTranslations("auth");
  const tc = useTranslations("common");
  const router = useRouter();

  const [step, setStep] = useState<"info" | "verify" | "pin">("info");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [userType, setUserType] = useState<"INDIVIDUAL" | "CORPORATE">(
    "INDIVIDUAL"
  );
  const [code, setCode] = useState("");
  const [pin, setPin] = useState("");
  const [pinConfirm, setPinConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [codeSent, setCodeSent] = useState(false);

  const handleSendCode = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/send-sms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCodeSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndSignup = async () => {
    setLoading(true);
    setError("");
    try {
      // Verify SMS
      const verifyRes = await fetch("/api/auth/verify-sms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) throw new Error(verifyData.error);

      // Signup
      const signupRes = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, name, userType, code }),
      });
      const signupData = await signupRes.json();
      if (!signupRes.ok) throw new Error(signupData.error);

      setStep("pin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다");
    } finally {
      setLoading(false);
    }
  };

  const handleSetupPin = async () => {
    if (pin !== pinConfirm) {
      setError(t("pinMismatch"));
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/setup-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (userType === "CORPORATE") {
        router.push("/signup/corporate-tier");
      } else {
        router.push("/mypage/profile");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다");
    } finally {
      setLoading(false);
    }
  };

  const handleSkipPin = () => {
    if (userType === "CORPORATE") {
      router.push("/signup/corporate-tier");
    } else {
      router.push("/mypage/profile");
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          <Briefcase className="h-6 w-6 text-primary" />
        </div>
        <CardTitle>{t("signupTitle")}</CardTitle>
        <CardDescription>{t("signupSubtitle")}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {error && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {step === "info" && (
          <>
            {/* Name */}
            <div className="space-y-2">
              <Label>{t("name")}</Label>
              <Input
                placeholder={t("namePlaceholder")}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label>{t("phoneNumber")}</Label>
              <div className="flex gap-2">
                <Input
                  placeholder={t("phonePlaceholder")}
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/[^0-9]/g, ""))
                  }
                  maxLength={11}
                  className="flex-1"
                />
                <Button
                  variant="outline"
                  onClick={handleSendCode}
                  disabled={phone.length < 10 || loading}
                  className="shrink-0"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : codeSent ? (
                    t("resendCode")
                  ) : (
                    t("sendCode")
                  )}
                </Button>
              </div>
            </div>

            {/* Verification Code */}
            {codeSent && (
              <div className="space-y-2">
                <Label>{t("verificationCode")}</Label>
                <Input
                  placeholder="000000"
                  value={code}
                  onChange={(e) =>
                    setCode(e.target.value.replace(/[^0-9]/g, ""))
                  }
                  maxLength={6}
                />
              </div>
            )}

            {/* Member Type */}
            <div className="space-y-2">
              <Label>{t("memberType")}</Label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setUserType("INDIVIDUAL")}
                  className={`flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition-colors ${
                    userType === "INDIVIDUAL"
                      ? "border-primary bg-primary/5"
                      : "border-muted hover:border-muted-foreground/30"
                  }`}
                >
                  <User className="h-6 w-6" />
                  <span className="text-sm font-medium">{t("individual")}</span>
                  <span className="text-xs text-muted-foreground">
                    {t("individualDesc")}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setUserType("CORPORATE")}
                  className={`flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition-colors ${
                    userType === "CORPORATE"
                      ? "border-primary bg-primary/5"
                      : "border-muted hover:border-muted-foreground/30"
                  }`}
                >
                  <Building2 className="h-6 w-6" />
                  <span className="text-sm font-medium">{t("corporate")}</span>
                  <span className="text-xs text-muted-foreground">
                    {t("corporateDesc")}
                  </span>
                </button>
              </div>
            </div>

            <Button
              className="w-full"
              onClick={handleVerifyAndSignup}
              disabled={
                !name || !phone || !code || code.length !== 6 || loading
              }
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              {tc("next")}
            </Button>
          </>
        )}

        {step === "pin" && (
          <>
            <p className="text-sm text-muted-foreground text-center">
              {t("enterPin")}
            </p>

            <div className="space-y-2">
              <Label>{t("otpPin")}</Label>
              <Input
                type="password"
                placeholder="000000"
                value={pin}
                onChange={(e) =>
                  setPin(e.target.value.replace(/[^0-9]/g, ""))
                }
                maxLength={6}
              />
            </div>

            <div className="space-y-2">
              <Label>{t("confirmPin")}</Label>
              <Input
                type="password"
                placeholder="000000"
                value={pinConfirm}
                onChange={(e) =>
                  setPinConfirm(e.target.value.replace(/[^0-9]/g, ""))
                }
                maxLength={6}
              />
            </div>

            <Button
              className="w-full"
              onClick={handleSetupPin}
              disabled={pin.length !== 6 || pinConfirm.length !== 6 || loading}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              {t("setupPin")}
            </Button>

            <Button
              variant="ghost"
              className="w-full"
              onClick={handleSkipPin}
            >
              {t("skipPin")}
            </Button>
          </>
        )}
      </CardContent>

      <CardFooter className="justify-center">
        <p className="text-sm text-muted-foreground">
          {t("hasAccount")}{" "}
          <Link href="/login" className="text-primary hover:underline">
            {tc("login")}
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
