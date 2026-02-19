"use client";

import { useTranslations } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";
import { Link } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination";
import {
  MapPin,
  Building2,
  Eye,
  Users,
  Star,
  Search,
  Home,
  UtensilsCrossed,
  Shield,
  Briefcase,
} from "lucide-react";
import { REGIONS, JOB_TYPES, VISA_TYPES } from "@/lib/constants";

type JobPosting = {
  id: number;
  title: string;
  region: string;
  jobType: string;
  visaTypes: string;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryType: string | null;
  dormitory: boolean;
  meals: boolean;
  insurance: boolean;
  viewCount: number;
  createdAt: string;
  user: {
    id: number;
    name: string;
    corporateProfile: {
      companyName: string;
      logoUrl: string | null;
    } | null;
  };
  _count: {
    applications: number;
    bookmarks: number;
  };
};

type Props = {
  jobs: JobPosting[];
  recommendedJobs: JobPosting[];
  pagination: {
    page: number;
    totalPages: number;
    total: number;
  };
  filters: {
    region?: string;
    jobType?: string;
    visaType?: string;
    search?: string;
  };
  isLoggedIn: boolean;
};

export function JobListContent({
  jobs,
  recommendedJobs,
  pagination,
  filters,
  isLoggedIn,
}: Props) {
  const t = useTranslations("jobs");
  const tc = useTranslations("common");
  const tr = useTranslations("regions");
  const tj = useTranslations("jobTypes");
  const tv = useTranslations("visa");

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const createQueryString = useCallback(
    (params: Record<string, string | undefined>) => {
      const newParams = new URLSearchParams(searchParams.toString());
      Object.entries(params).forEach(([key, value]) => {
        if (value) {
          newParams.set(key, value);
        } else {
          newParams.delete(key);
        }
      });
      // Reset page when filters change (unless changing page itself)
      if (!("page" in params)) {
        newParams.delete("page");
      }
      return newParams.toString();
    },
    [searchParams]
  );

  const handleFilterChange = (key: string, value: string) => {
    const queryString = createQueryString({
      [key]: value === "all" ? undefined : value,
    });
    router.push(`${pathname}${queryString ? `?${queryString}` : ""}`);
  };

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const searchValue = formData.get("search") as string;
    const queryString = createQueryString({
      search: searchValue || undefined,
    });
    router.push(`${pathname}${queryString ? `?${queryString}` : ""}`);
  };

  const formatSalary = (job: JobPosting) => {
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

  const getPaginationRange = () => {
    const { page, totalPages } = pagination;
    const delta = 2;
    const range: (number | "ellipsis")[] = [];

    for (
      let i = Math.max(2, page - delta);
      i <= Math.min(totalPages - 1, page + delta);
      i++
    ) {
      range.push(i);
    }

    if (page - delta > 2) {
      range.unshift("ellipsis");
    }
    if (page + delta < totalPages - 1) {
      range.push("ellipsis");
    }

    if (totalPages > 0) range.unshift(1);
    if (totalPages > 1) range.push(totalPages);

    return range;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{t("title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("subtitle")}</p>
      </div>

      {/* Search & Filters */}
      {isLoggedIn && (
        <div className="mb-8 space-y-4">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                name="search"
                placeholder={t("searchPlaceholder")}
                defaultValue={filters.search || ""}
                className="pl-10"
              />
            </div>
            <Button type="submit">{tc("search")}</Button>
          </form>

          <div className="flex flex-wrap gap-3">
            <Select
              value={filters.region || "all"}
              onValueChange={(v) => handleFilterChange("region", v)}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder={t("allRegions")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("allRegions")}</SelectItem>
                {REGIONS.map((region) => (
                  <SelectItem key={region} value={region}>
                    {tr(region)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={filters.jobType || "all"}
              onValueChange={(v) => handleFilterChange("jobType", v)}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder={t("allJobTypes")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("allJobTypes")}</SelectItem>
                {JOB_TYPES.map((jobType) => (
                  <SelectItem key={jobType} value={jobType}>
                    {tj(jobType)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={filters.visaType || "all"}
              onValueChange={(v) => handleFilterChange("visaType", v)}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder={t("allVisaTypes")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("allVisaTypes")}</SelectItem>
                {VISA_TYPES.map((visa) => (
                  <SelectItem key={visa} value={visa}>
                    {tv(visa)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {/* Recommended Jobs Section */}
      {recommendedJobs.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
            <h2 className="text-xl font-semibold">{t("recommended")}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendedJobs.map((job) => (
              <JobCard
                key={`rec-${job.id}`}
                job={job}
                formatSalary={formatSalary}
                t={t}
                tr={tr}
                tj={tj}
                tv={tv}
                isRecommended
              />
            ))}
          </div>
        </div>
      )}

      {/* Job Listings */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {pagination.total.toLocaleString()}
          {tc("count")}
        </p>
      </div>

      {jobs.length === 0 ? (
        <div className="py-20 text-center">
          <Briefcase className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <p className="mt-4 text-lg text-muted-foreground">
            {tc("noResults")}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              formatSalary={formatSalary}
              t={t}
              tr={tr}
              tj={tj}
              tv={tv}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="mt-8">
          <Pagination>
            <PaginationContent>
              {pagination.page > 1 && (
                <PaginationItem>
                  <PaginationPrevious
                    href={`${pathname}?${createQueryString({ page: String(pagination.page - 1) })}`}
                  />
                </PaginationItem>
              )}

              {getPaginationRange().map((item, index) =>
                item === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${index}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={item}>
                    <PaginationLink
                      href={`${pathname}?${createQueryString({ page: String(item) })}`}
                      isActive={item === pagination.page}
                    >
                      {item}
                    </PaginationLink>
                  </PaginationItem>
                )
              )}

              {pagination.page < pagination.totalPages && (
                <PaginationItem>
                  <PaginationNext
                    href={`${pathname}?${createQueryString({ page: String(pagination.page + 1) })}`}
                  />
                </PaginationItem>
              )}
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}

function JobCard({
  job,
  formatSalary,
  t,
  tr,
  tj,
  tv,
  isRecommended,
}: {
  job: JobPosting;
  formatSalary: (job: JobPosting) => string;
  t: ReturnType<typeof useTranslations<"jobs">>;
  tr: ReturnType<typeof useTranslations<"regions">>;
  tj: ReturnType<typeof useTranslations<"jobTypes">>;
  tv: ReturnType<typeof useTranslations<"visa">>;
  isRecommended?: boolean;
}) {
  const visaList = job.visaTypes.split(",").filter(Boolean);
  const companyName =
    job.user.corporateProfile?.companyName || job.user.name;

  return (
    <Link href={`/jobs/${job.id}`}>
      <Card
        className={`hover:shadow-md transition-shadow h-full ${isRecommended ? "border-yellow-200 bg-yellow-50/30 dark:border-yellow-900 dark:bg-yellow-950/20" : ""}`}
      >
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-base truncate">{job.title}</h3>
              <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
                <Building2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{companyName}</span>
              </div>
            </div>
            {isRecommended && (
              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500 shrink-0 ml-2" />
            )}
          </div>

          <div className="space-y-1.5 text-sm text-muted-foreground mb-3">
            <div className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span>{tr(job.region as Parameters<typeof tr>[0])}</span>
              <span className="mx-1 text-border">|</span>
              <span>{tj(job.jobType as Parameters<typeof tj>[0])}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-medium text-foreground">
                {formatSalary(job)}
              </span>
            </div>
          </div>

          {/* Visa badges */}
          <div className="flex flex-wrap gap-1 mb-3">
            {visaList.slice(0, 3).map((visa) => (
              <Badge key={visa} variant="secondary" className="text-xs">
                {tv(visa as Parameters<typeof tv>[0])}
              </Badge>
            ))}
            {visaList.length > 3 && (
              <Badge variant="secondary" className="text-xs">
                +{visaList.length - 3}
              </Badge>
            )}
          </div>

          {/* Benefits badges */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {job.dormitory && (
              <Badge variant="outline" className="text-xs gap-1">
                <Home className="h-3 w-3" />
                {t("dormitory")}
              </Badge>
            )}
            {job.meals && (
              <Badge variant="outline" className="text-xs gap-1">
                <UtensilsCrossed className="h-3 w-3" />
                {t("meals")}
              </Badge>
            )}
            {job.insurance && (
              <Badge variant="outline" className="text-xs gap-1">
                <Shield className="h-3 w-3" />
                {t("insurance")}
              </Badge>
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center gap-3 text-xs text-muted-foreground pt-2 border-t">
            <div className="flex items-center gap-1">
              <Eye className="h-3 w-3" />
              <span>{job.viewCount}</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              <span>
                {t("applicantCount")} {job._count.applications}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
