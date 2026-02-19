"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  User,
  MapPin,
  Briefcase,
  GraduationCap,
  Languages,
  Calendar,
  Mail,
  Lock,
  CreditCard,
  ArrowLeft,
  FileText,
} from "lucide-react";

type SeekerProfile = {
  id: number;
  userId: number;
  nameInitial: string;
  name?: string;
  nationality: string | null;
  gender: string | null;
  birthDate?: string | null;
  visaType: string | null;
  visaExpiry?: string | null;
  desiredRegion: string | null;
  desiredJobType: string | null;
  koreanLevel: string | null;
  desiredSalary: number | null;
  profileImage: string | null;
  address?: string | null;
  email?: string | null;
  education?: string | null;
  experience?: string | null;
  skills?: string | null;
  certifications?: string | null;
  introduction?: string | null;
  availableDate?: string | null;
  attachments?: Array<{
    id: number;
    fileName: string;
    fileUrl: string;
    type: string;
  }>;
  createdAt: string;
};

type SeekerResponse = {
  profile: SeekerProfile;
  accessLevel: "basic" | "full";
  message?: string;
  freeViewsRemaining?: number;
  creditBalance?: number;
};

export default function SeekerDetailPage() {
  const t = useTranslations("seekers");
  const tc = useTranslations("common");
  const tp = useTranslations("profile");
  const tv = useTranslations("visa");
  const tr = useTranslations("regions");
  const tjt = useTranslations("jobTypes");
  const params = useParams();
  const [data, setData] = useState<SeekerResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSeeker() {
      try {
        const res = await fetch(`/api/seekers/${params.id}`);
        if (!res.ok) {
          const errData = await res.json();
          setError(errData.error || "Failed to load");
          return;
        }
        const result = await res.json();
        setData(result);
      } catch {
        setError("서버 오류가 발생했습니다.");
      } finally {
        setLoading(false);
      }
    }
    fetchSeeker();
  }, [params.id]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="h-8 w-48 bg-muted animate-pulse rounded" />
          <div className="h-64 bg-muted animate-pulse rounded-lg" />
          <div className="h-48 bg-muted animate-pulse rounded-lg" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto text-center py-16">
          <User className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground">{error || tc("noResults")}</p>
          <Link href="/seekers">
            <Button variant="outline" className="mt-4 gap-1">
              <ArrowLeft className="h-4 w-4" />
              {tc("back")}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const { profile, accessLevel, message } = data;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
        {/* Back button */}
        <Link href="/seekers">
          <Button variant="ghost" className="gap-1 mb-4" size="sm">
            <ArrowLeft className="h-4 w-4" />
            {tc("back")}
          </Button>
        </Link>

        {/* Profile Header */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              {profile.profileImage ? (
                <img
                  src={profile.profileImage}
                  alt=""
                  className="h-20 w-20 rounded-full object-cover border"
                />
              ) : (
                <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <span className="text-2xl font-bold text-primary">
                    {profile.nameInitial.charAt(0)}
                  </span>
                </div>
              )}
              <div className="flex-1">
                <h1 className="text-2xl font-bold">
                  {accessLevel === "full" && profile.name
                    ? profile.name
                    : profile.nameInitial}
                </h1>
                {profile.nationality && (
                  <p className="text-muted-foreground">{profile.nationality}</p>
                )}
                <div className="flex flex-wrap gap-2 mt-2">
                  {profile.visaType && (
                    <Badge variant="secondary">
                      {tv(profile.visaType as Parameters<typeof tv>[0])}
                    </Badge>
                  )}
                  {profile.gender && (
                    <Badge variant="outline">
                      {profile.gender === "MALE" ? t("male") : t("female")}
                    </Badge>
                  )}
                  {profile.koreanLevel && (
                    <Badge variant="outline">
                      <Languages className="h-3 w-3 mr-1" />
                      {profile.koreanLevel}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Access restriction notice */}
        {accessLevel === "basic" && message && (
          <Alert className="mb-6">
            <Lock className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>{message}</span>
              <Link href="/mypage/credits">
                <Button size="sm" variant="outline" className="ml-2 gap-1">
                  <CreditCard className="h-3 w-3" />
                  {t("purchaseCredits")}
                </Button>
              </Link>
            </AlertDescription>
          </Alert>
        )}

        {/* Free views / credit balance info */}
        {accessLevel === "full" &&
          data.freeViewsRemaining !== undefined && (
            <div className="text-sm text-muted-foreground mb-4">
              {data.freeViewsRemaining > 0
                ? t("freeViewsRemaining", {
                    count: data.freeViewsRemaining,
                  })
                : `${tc("viewMore")} - ${data.creditBalance}`}
            </div>
          )}

        {/* Basic Info (always visible) */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">{tp("resume")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {profile.desiredRegion && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {t("desiredRegion")}
                    </p>
                    <p className="text-sm font-medium">
                      {tr(
                        profile.desiredRegion as Parameters<typeof tr>[0]
                      )}
                    </p>
                  </div>
                </div>
              )}

              {profile.desiredJobType && (
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {t("desiredJobType")}
                    </p>
                    <p className="text-sm font-medium">
                      {tjt(
                        profile.desiredJobType as Parameters<typeof tjt>[0]
                      )}
                    </p>
                  </div>
                </div>
              )}

              {profile.desiredSalary && (
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {t("desiredSalary")}
                    </p>
                    <p className="text-sm font-medium">
                      {profile.desiredSalary.toLocaleString()} {tc("won")}
                    </p>
                  </div>
                </div>
              )}

              {profile.koreanLevel && (
                <div className="flex items-center gap-2">
                  <Languages className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {t("koreanLevel")}
                    </p>
                    <p className="text-sm font-medium">{profile.koreanLevel}</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Full Info (only for full access) */}
        {accessLevel === "full" && (
          <>
            {/* Contact & Personal */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg">{tp("address")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {profile.birthDate && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {t("birthDate")}: {profile.birthDate}
                    </span>
                  </div>
                )}
                {profile.address && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{profile.address}</span>
                  </div>
                )}
                {profile.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{profile.email}</span>
                  </div>
                )}
                {profile.visaExpiry && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {t("visaExpiry")}: {profile.visaExpiry}
                    </span>
                  </div>
                )}
                {profile.availableDate && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {t("availableDate")}: {profile.availableDate}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Education & Experience */}
            {(profile.education || profile.experience) && (
              <Card className="mb-6">
                <CardContent className="p-6 space-y-4">
                  {profile.education && (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <GraduationCap className="h-4 w-4 text-muted-foreground" />
                        <h3 className="font-medium">{t("education")}</h3>
                      </div>
                      <p className="text-sm whitespace-pre-wrap pl-6">
                        {profile.education}
                      </p>
                    </div>
                  )}

                  {profile.education && profile.experience && <Separator />}

                  {profile.experience && (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                        <h3 className="font-medium">{t("experience")}</h3>
                      </div>
                      <p className="text-sm whitespace-pre-wrap pl-6">
                        {profile.experience}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Skills & Certifications */}
            {(profile.skills || profile.certifications) && (
              <Card className="mb-6">
                <CardContent className="p-6 space-y-4">
                  {profile.skills && (
                    <div>
                      <h3 className="font-medium mb-1">{t("skills")}</h3>
                      <p className="text-sm whitespace-pre-wrap">
                        {profile.skills}
                      </p>
                    </div>
                  )}

                  {profile.skills && profile.certifications && <Separator />}

                  {profile.certifications && (
                    <div>
                      <h3 className="font-medium mb-1">
                        {t("certifications")}
                      </h3>
                      <p className="text-sm whitespace-pre-wrap">
                        {profile.certifications}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Introduction */}
            {profile.introduction && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="text-lg">
                    {t("introduction")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm whitespace-pre-wrap">
                    {profile.introduction}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Attachments */}
            {profile.attachments && profile.attachments.length > 0 && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="text-lg">
                    {tp("uploadDocument")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {profile.attachments.map((att) => (
                      <a
                        key={att.id}
                        href={att.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-md border p-2 hover:bg-muted/50 transition-colors"
                      >
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{att.fileName}</span>
                      </a>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}

        {/* Locked content placeholder */}
        {accessLevel === "basic" && (
          <Card className="mb-6">
            <CardContent className="p-8 text-center">
              <Lock className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <h3 className="font-medium mb-1">
                {t("creditsRequired")}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                {t("purchaseCredits")}
              </p>
              <Link href="/pricing">
                <Button>{tc("viewMore")}</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
