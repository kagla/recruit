"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  MapPin,
  Building2,
  Eye,
  Users,
  Clock,
  Calendar,
  Home,
  UtensilsCrossed,
  Shield,
  Bookmark,
  BookmarkCheck,
  ArrowLeft,
  Globe,
  ExternalLink,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import type { UserType } from "@/generated/prisma/client";

type JobDetail = {
  id: number;
  title: string;
  description: string;
  requirements: string | null;
  benefits: string | null;
  region: string;
  detailAddress: string | null;
  jobType: string;
  jobCategory: string | null;
  visaTypes: string;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryType: string | null;
  workingHours: string | null;
  workingDays: string | null;
  dormitory: boolean;
  meals: boolean;
  insurance: boolean;
  status: string;
  viewCount: number;
  expiresAt: string | null;
  createdAt: string;
  user: {
    id: number;
    name: string;
    corporateProfile: {
      companyName: string;
      logoUrl: string | null;
      industry: string | null;
      employeeCount: number | null;
      address: string | null;
      website: string | null;
      description: string | null;
    } | null;
  };
  _count: {
    applications: number;
    bookmarks: number;
  };
};

type Props = {
  job: JobDetail;
  isLoggedIn: boolean;
  userType: UserType | null;
  isBookmarked: boolean;
  hasApplied: boolean;
  isSeeker: boolean;
  isOwner: boolean;
};

export function JobDetailContent({
  job,
  isLoggedIn,
  userType,
  isBookmarked: initialBookmarked,
  hasApplied: initialApplied,
  isSeeker,
  isOwner,
}: Props) {
  const t = useTranslations("jobs");
  const tc = useTranslations("common");
  const tr = useTranslations("regions");
  const tj = useTranslations("jobTypes");
  const tv = useTranslations("visa");
  const tp = useTranslations("profile");
  const ta = useTranslations("application");

  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [applied, setApplied] = useState(initialApplied);
  const [showApplyDialog, setShowApplyDialog] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const visaList = job.visaTypes.split(",").filter(Boolean);
  const company = job.user.corporateProfile;
  const companyName = company?.companyName || job.user.name;
  const canViewDetails = isLoggedIn && (userType === "INDIVIDUAL" ? isSeeker : true);
  const isClosed = job.status === "CLOSED";

  const formatSalary = () => {
    if (!job.salaryMin && !job.salaryMax) return t("salaryNegotiable");

    const typeLabel = job.salaryType
      ? t(job.salaryType as "monthly" | "hourly" | "yearly")
      : t("monthly");

    if (job.salaryMin && job.salaryMax) {
      return `${typeLabel} ${job.salaryMin.toLocaleString()}~${job.salaryMax.toLocaleString()}${tc("won")}`;
    }
    if (job.salaryMin) {
      return `${typeLabel} ${job.salaryMin.toLocaleString()}${tc("won")}~`;
    }
    if (job.salaryMax) {
      return `${typeLabel} ~${job.salaryMax.toLocaleString()}${tc("won")}`;
    }
    return t("salaryNegotiable");
  };

  const handleBookmark = async () => {
    if (!isLoggedIn) {
      toast.error(t("loginToApply"));
      return;
    }

    try {
      const res = await fetch(`/api/jobs/${job.id}/bookmark`, {
        method: "POST",
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error);
        return;
      }

      setBookmarked(data.bookmarked);
      toast.success(data.bookmarked ? t("bookmarkAdded") : t("bookmarkRemoved"));
    } catch {
      toast.error("An error occurred");
    }
  };

  const handleApply = async () => {
    if (!isLoggedIn) {
      toast.error(t("loginToApply"));
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/jobs/${job.id}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coverLetter: coverLetter || undefined }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error);
        return;
      }

      setApplied(true);
      setShowApplyDialog(false);
      toast.success(t("applicationSuccess"));
    } catch {
      toast.error("An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back button */}
      <div className="mb-6">
        <Link href="/jobs">
          <Button variant="ghost" size="sm" className="gap-1">
            <ArrowLeft className="h-4 w-4" />
            {tc("back")}
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Title card */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {isClosed && (
                      <Badge variant="destructive">{t("closed")}</Badge>
                    )}
                    {job.expiresAt && (
                      <Badge variant="outline">
                        {t("deadline")}:{" "}
                        {new Date(job.expiresAt).toLocaleDateString()}
                      </Badge>
                    )}
                  </div>
                  <h1 className="text-2xl font-bold mb-2">{job.title}</h1>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Building2 className="h-4 w-4" />
                    <span className="font-medium">{companyName}</span>
                  </div>
                </div>
              </div>

              {/* Quick info */}
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {tr(job.region as Parameters<typeof tr>[0])}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium">{formatSalary()}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Eye className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {t("viewCount")} {job.viewCount}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {t("applicantCount")} {job._count.applications}
                  </span>
                </div>
              </div>

              {/* Benefits badges */}
              <div className="mt-4 flex flex-wrap gap-2">
                {visaList.map((visa) => (
                  <Badge key={visa} variant="secondary">
                    {tv(visa as Parameters<typeof tv>[0])}
                  </Badge>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {job.dormitory && (
                  <Badge variant="outline" className="gap-1">
                    <Home className="h-3 w-3" />
                    {t("dormitory")}
                  </Badge>
                )}
                {job.meals && (
                  <Badge variant="outline" className="gap-1">
                    <UtensilsCrossed className="h-3 w-3" />
                    {t("meals")}
                  </Badge>
                )}
                {job.insurance && (
                  <Badge variant="outline" className="gap-1">
                    <Shield className="h-3 w-3" />
                    {t("insurance")}
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Hidden details notice */}
          {!canViewDetails && (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                {!isLoggedIn
                  ? t("loginToApply")
                  : t("registerToView")}
              </AlertDescription>
            </Alert>
          )}

          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>{t("description")}</CardTitle>
            </CardHeader>
            <CardContent>
              {canViewDetails ? (
                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                  {job.description}
                </div>
              ) : (
                <p className="text-muted-foreground text-sm italic">
                  {!isLoggedIn
                    ? t("loginToApply")
                    : t("registerToView")}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Requirements */}
          {job.requirements && canViewDetails && (
            <Card>
              <CardHeader>
                <CardTitle>{t("requirements")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                  {job.requirements}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Benefits detail */}
          {job.benefits && canViewDetails && (
            <Card>
              <CardHeader>
                <CardTitle>{t("benefits")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                  {job.benefits}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Working conditions */}
          {canViewDetails && (job.workingHours || job.workingDays || job.detailAddress) && (
            <Card>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {job.workingHours && (
                    <div className="flex items-start gap-3">
                      <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">{t("workingHours")}</p>
                        <p className="text-sm text-muted-foreground">
                          {job.workingHours}
                        </p>
                      </div>
                    </div>
                  )}
                  {job.workingDays && (
                    <div className="flex items-start gap-3">
                      <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">{t("workingDays")}</p>
                        <p className="text-sm text-muted-foreground">
                          {job.workingDays}
                        </p>
                      </div>
                    </div>
                  )}
                  {job.detailAddress && (
                    <div className="flex items-start gap-3 sm:col-span-2">
                      <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm font-medium">{tp("address")}</p>
                        <p className="text-sm text-muted-foreground">
                          {job.detailAddress}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Action buttons */}
          <Card>
            <CardContent className="p-6 space-y-3">
              {!isOwner && userType !== "CORPORATE" && (
                <>
                  {applied ? (
                    <Button className="w-full" disabled>
                      {t("alreadyApplied")}
                    </Button>
                  ) : isClosed ? (
                    <Button className="w-full" disabled>
                      {t("closed")}
                    </Button>
                  ) : !isLoggedIn ? (
                    <Link href="/login" className="block">
                      <Button className="w-full">{t("loginToApply")}</Button>
                    </Link>
                  ) : !isSeeker ? (
                    <Button className="w-full" disabled>
                      {t("needSeekingCoupon")}
                    </Button>
                  ) : (
                    <Button
                      className="w-full"
                      onClick={() => setShowApplyDialog(true)}
                    >
                      {t("applyNow")}
                    </Button>
                  )}

                  {isLoggedIn && userType === "INDIVIDUAL" && (
                    <Button
                      variant="outline"
                      className="w-full gap-2"
                      onClick={handleBookmark}
                    >
                      {bookmarked ? (
                        <>
                          <BookmarkCheck className="h-4 w-4" />
                          {t("bookmarked")}
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-4 w-4" />
                          {t("bookmark")}
                        </>
                      )}
                    </Button>
                  )}
                </>
              )}

              {isOwner && (
                <Link href={`/mypage/postings`} className="block">
                  <Button variant="outline" className="w-full">
                    {tc("edit")}
                  </Button>
                </Link>
              )}

              <Separator />

              {/* Quick info in sidebar */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("region")}</span>
                  <span>{tr(job.region as Parameters<typeof tr>[0])}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("jobType")}</span>
                  <span>{tj(job.jobType as Parameters<typeof tj>[0])}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("salary")}</span>
                  <span>{formatSalary()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t("postedAt")}</span>
                  <span>
                    {new Date(job.createdAt).toLocaleDateString()}
                  </span>
                </div>
                {job.expiresAt && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      {t("deadline")}
                    </span>
                    <span>
                      {new Date(job.expiresAt).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Company info */}
          {company && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t("companyInfo")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  {company.logoUrl ? (
                    <img
                      src={company.logoUrl}
                      alt={company.companyName}
                      className="h-12 w-12 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
                      <Building2 className="h-6 w-6 text-muted-foreground" />
                    </div>
                  )}
                  <div>
                    <p className="font-semibold">{company.companyName}</p>
                    {company.industry && (
                      <p className="text-sm text-muted-foreground">
                        {company.industry}
                      </p>
                    )}
                  </div>
                </div>

                {canViewDetails && (
                  <>
                    {company.address && (
                      <div className="flex items-start gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                        <span>{company.address}</span>
                      </div>
                    )}
                    {company.employeeCount && (
                      <div className="flex items-center gap-2 text-sm">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {tp("employeeCount")}: {company.employeeCount}
                        </span>
                      </div>
                    )}
                    {company.website && (
                      <div className="flex items-center gap-2 text-sm">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                        <a
                          href={company.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline inline-flex items-center gap-1"
                        >
                          {tp("website")}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    )}
                    {company.description && (
                      <div className="text-sm text-muted-foreground pt-2 border-t">
                        <p className="line-clamp-4">{company.description}</p>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Apply Dialog */}
      <Dialog open={showApplyDialog} onOpenChange={setShowApplyDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("applyNow")}</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground mb-4">
              {job.title} - {companyName}
            </p>
            <div>
              <label className="text-sm font-medium">
                {ta("coverLetter")} ({tc("optional")})
              </label>
              <Textarea
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder={ta("coverLetter")}
                className="mt-2"
                rows={6}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowApplyDialog(false)}
            >
              {tc("cancel")}
            </Button>
            <Button onClick={handleApply} disabled={isSubmitting}>
              {isSubmitting ? tc("loading") : tc("submit")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
