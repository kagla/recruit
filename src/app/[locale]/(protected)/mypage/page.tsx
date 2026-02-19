"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import {
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Briefcase,
  Users,
  CreditCard,
  AlertCircle,
} from "lucide-react";
import { useEffect, useState } from "react";

type UserInfo = {
  id: number;
  name: string;
  userType: "INDIVIDUAL" | "CORPORATE" | "ADMIN";
};

type IndividualStats = {
  totalApplications: number;
  pendingApplications: number;
  acceptedApplications: number;
  rejectedApplications: number;
  isResumeComplete: boolean;
  isSeekingActive: boolean;
};

type CorporateStats = {
  totalPostings: number;
  activePostings: number;
  totalApplicants: number;
  pendingApplicants: number;
  creditBalance: number;
  tier: string;
  isProfileComplete: boolean;
};

export default function MyPageDashboard() {
  const t = useTranslations("mypage");
  const tc = useTranslations("common");
  const tp = useTranslations("profile");
  const [user, setUser] = useState<UserInfo | null>(null);
  const [individualStats, setIndividualStats] =
    useState<IndividualStats | null>(null);
  const [corporateStats, setCorporateStats] = useState<CorporateStats | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        // Fetch user info
        const sessionRes = await fetch("/api/auth/session");
        const sessionData = await sessionRes.json();
        if (!sessionData.user) return;
        setUser(sessionData.user);

        // Fetch stats based on user type
        if (sessionData.user.userType === "INDIVIDUAL") {
          const profileRes = await fetch("/api/profiles/individual");
          const profileData = await profileRes.json();

          // Get application stats
          const stats: IndividualStats = {
            totalApplications: 0,
            pendingApplications: 0,
            acceptedApplications: 0,
            rejectedApplications: 0,
            isResumeComplete: profileData.profile?.isResumeComplete || false,
            isSeekingActive: profileData.profile?.isSeekingActive || false,
          };

          setIndividualStats(stats);
        } else if (sessionData.user.userType === "CORPORATE") {
          const profileRes = await fetch("/api/profiles/corporate");
          const profileData = await profileRes.json();

          const stats: CorporateStats = {
            totalPostings: 0,
            activePostings: 0,
            totalApplicants: 0,
            pendingApplicants: 0,
            creditBalance: 0,
            tier: profileData.profile?.tier || "ASSOCIATE",
            isProfileComplete: profileData.profile?.isProfileComplete || false,
          };

          setCorporateStats(stats);
        }
      } catch (error) {
        console.error("Failed to load dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-muted animate-pulse rounded" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("dashboard")}</h1>

      {/* Profile completeness alert */}
      {user?.userType === "INDIVIDUAL" &&
        individualStats &&
        !individualStats.isResumeComplete && (
          <Card className="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/30">
            <CardContent className="flex items-center gap-3 py-4">
              <AlertCircle className="h-5 w-5 text-orange-500 shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium">{tp("profileIncomplete")}</p>
              </div>
              <Link href="/mypage/profile">
                <Button size="sm" variant="outline">
                  {tp("editProfile")}
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

      {user?.userType === "CORPORATE" &&
        corporateStats &&
        !corporateStats.isProfileComplete && (
          <Card className="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/30">
            <CardContent className="flex items-center gap-3 py-4">
              <AlertCircle className="h-5 w-5 text-orange-500 shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium">{tp("profileIncomplete")}</p>
              </div>
              <Link href="/mypage/profile">
                <Button size="sm" variant="outline">
                  {tp("editProfile")}
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

      {/* Individual Dashboard Stats */}
      {user?.userType === "INDIVIDUAL" && individualStats && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("totalApplications")}
                </CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {individualStats.totalApplications}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("pendingApplications")}
                </CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {individualStats.pendingApplications}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("acceptedApplications")}
                </CardTitle>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {individualStats.acceptedApplications}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("rejectedApplications")}
                </CardTitle>
                <XCircle className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  {individualStats.rejectedApplications}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {tc("viewMore")}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Link href="/mypage/profile">
                <Button variant="outline" size="sm">
                  {tp("editProfile")}
                </Button>
              </Link>
              <Link href="/mypage/applications">
                <Button variant="outline" size="sm">
                  {t("applications")}
                </Button>
              </Link>
              <Link href="/jobs">
                <Button variant="outline" size="sm">
                  {tc("search")}
                </Button>
              </Link>
            </CardContent>
          </Card>
        </>
      )}

      {/* Corporate Dashboard Stats */}
      {user?.userType === "CORPORATE" && corporateStats && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("postings")}
                </CardTitle>
                <Briefcase className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {corporateStats.totalPostings}
                </div>
                <p className="text-xs text-muted-foreground">
                  {corporateStats.activePostings} active
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("totalApplications")}
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {corporateStats.totalApplicants}
                </div>
                <p className="text-xs text-muted-foreground">
                  {corporateStats.pendingApplicants}{" "}
                  {t("pendingApplications").toLowerCase()}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {t("creditBalance")}
                </CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {corporateStats.creditBalance}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Membership
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Badge variant="secondary" className="text-sm">
                  {corporateStats.tier}
                </Badge>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {tc("viewMore")}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Link href="/mypage/postings/new">
                <Button size="sm">{t("newPosting")}</Button>
              </Link>
              <Link href="/mypage/profile">
                <Button variant="outline" size="sm">
                  {tp("editProfile")}
                </Button>
              </Link>
              <Link href="/mypage/credits">
                <Button variant="outline" size="sm">
                  {t("purchaseCredits")}
                </Button>
              </Link>
              <Link href="/seekers">
                <Button variant="outline" size="sm">
                  {tc("search")}
                </Button>
              </Link>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
