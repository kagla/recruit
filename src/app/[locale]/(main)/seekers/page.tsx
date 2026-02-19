"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { REGIONS, JOB_TYPES, VISA_TYPES } from "@/lib/constants";
import {
  User,
  MapPin,
  Briefcase,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

type Seeker = {
  id: number;
  userId: number;
  nameInitial: string;
  nationality: string | null;
  gender: string | null;
  visaType: string | null;
  desiredRegion: string | null;
  desiredJobType: string | null;
  koreanLevel: string | null;
  desiredSalary: number | null;
  profileImage: string | null;
  createdAt: string;
};

type PaginationInfo = {
  page: number;
  totalPages: number;
  total: number;
};

export default function SeekersPage() {
  const t = useTranslations("seekers");
  const tc = useTranslations("common");
  const tj = useTranslations("jobs");
  const tv = useTranslations("visa");
  const tr = useTranslations("regions");
  const tjt = useTranslations("jobTypes");
  const searchParams = useSearchParams();
  const router = useRouter();
  const [seekers, setSeekers] = useState<Seeker[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [region, setRegion] = useState(searchParams.get("region") || "");
  const [jobType, setJobType] = useState(searchParams.get("jobType") || "");
  const [visaType, setVisaType] = useState(searchParams.get("visaType") || "");
  const page = parseInt(searchParams.get("page") || "1", 10);

  const fetchSeekers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      if (region) params.set("region", region);
      if (jobType) params.set("jobType", jobType);
      if (visaType) params.set("visaType", visaType);

      const res = await fetch(`/api/seekers?${params.toString()}`);
      const data = await res.json();

      setSeekers(data.seekers || []);
      setPagination(data.pagination || null);
    } catch (error) {
      console.error("Failed to fetch seekers:", error);
    } finally {
      setLoading(false);
    }
  }, [page, region, jobType, visaType]);

  useEffect(() => {
    fetchSeekers();
  }, [fetchSeekers]);

  function updateFilters(newFilters: Record<string, string>) {
    const params = new URLSearchParams();
    const merged = {
      region: newFilters.region ?? region,
      jobType: newFilters.jobType ?? jobType,
      visaType: newFilters.visaType ?? visaType,
    };

    if (merged.region) params.set("region", merged.region);
    if (merged.jobType) params.set("jobType", merged.jobType);
    if (merged.visaType) params.set("visaType", merged.visaType);
    params.set("page", "1");

    router.push(`?${params.toString()}`);

    if ("region" in newFilters) setRegion(newFilters.region || "");
    if ("jobType" in newFilters) setJobType(newFilters.jobType || "");
    if ("visaType" in newFilters) setVisaType(newFilters.visaType || "");
  }

  function goToPage(newPage: number) {
    const params = new URLSearchParams();
    if (region) params.set("region", region);
    if (jobType) params.set("jobType", jobType);
    if (visaType) params.set("visaType", visaType);
    params.set("page", String(newPage));
    router.push(`?${params.toString()}`);
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{t("title")}</h1>
        <p className="text-muted-foreground mt-1">{t("subtitle")}</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <Select
          value={region}
          onValueChange={(val) =>
            updateFilters({ region: val === "all" ? "" : val })
          }
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder={tj("allRegions")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{tj("allRegions")}</SelectItem>
            {REGIONS.map((r) => (
              <SelectItem key={r} value={r}>
                {tr(r)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={jobType}
          onValueChange={(val) =>
            updateFilters({ jobType: val === "all" ? "" : val })
          }
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder={tj("allJobTypes")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{tj("allJobTypes")}</SelectItem>
            {JOB_TYPES.map((jt) => (
              <SelectItem key={jt} value={jt}>
                {tjt(jt)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={visaType}
          onValueChange={(val) =>
            updateFilters({ visaType: val === "all" ? "" : val })
          }
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder={tj("allVisaTypes")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{tj("allVisaTypes")}</SelectItem>
            {VISA_TYPES.map((vt) => (
              <SelectItem key={vt} value={vt}>
                {tv(vt)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Results count */}
      {pagination && (
        <p className="text-sm text-muted-foreground mb-4">
          {pagination.total} {t("title")}
        </p>
      )}

      {/* Seeker Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-12 w-12 rounded-full" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-28" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : seekers.length === 0 ? (
        <div className="text-center py-16">
          <User className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground">{tc("noResults")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {seekers.map((seeker) => (
            <Link key={seeker.id} href={`/seekers/${seeker.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3 mb-3">
                    {seeker.profileImage ? (
                      <img
                        src={seeker.profileImage}
                        alt=""
                        className="h-12 w-12 rounded-full object-cover border"
                      />
                    ) : (
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-lg font-bold text-primary">
                          {seeker.nameInitial.charAt(0)}
                        </span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">
                        {seeker.nameInitial}
                      </p>
                      {seeker.nationality && (
                        <p className="text-sm text-muted-foreground">
                          {seeker.nationality}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    {seeker.visaType && (
                      <Badge variant="secondary" className="text-xs">
                        {tv(seeker.visaType as Parameters<typeof tv>[0])}
                      </Badge>
                    )}

                    {seeker.desiredRegion && (
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        <span>
                          {tr(
                            seeker.desiredRegion as Parameters<typeof tr>[0]
                          )}
                        </span>
                      </div>
                    )}

                    {seeker.desiredJobType && (
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Briefcase className="h-3 w-3" />
                        <span>
                          {tjt(
                            seeker.desiredJobType as Parameters<typeof tjt>[0]
                          )}
                        </span>
                      </div>
                    )}

                    {seeker.koreanLevel && (
                      <p className="text-xs text-muted-foreground">
                        {t("koreanLevel")}: {seeker.koreanLevel}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-8">
          <Button
            variant="outline"
            size="icon"
            disabled={page <= 1}
            onClick={() => goToPage(page - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
            .filter(
              (p) =>
                p === 1 ||
                p === pagination.totalPages ||
                Math.abs(p - page) <= 2
            )
            .reduce<number[]>((acc, p, i, arr) => {
              if (i > 0 && p - arr[i - 1] > 1) {
                acc.push(-1);
              }
              acc.push(p);
              return acc;
            }, [])
            .map((p, i) =>
              p === -1 ? (
                <span
                  key={`ellipsis-${i}`}
                  className="px-2 text-muted-foreground"
                >
                  ...
                </span>
              ) : (
                <Button
                  key={p}
                  variant={p === page ? "default" : "outline"}
                  size="icon"
                  onClick={() => goToPage(p)}
                >
                  {p}
                </Button>
              )
            )}

          <Button
            variant="outline"
            size="icon"
            disabled={page >= pagination.totalPages}
            onClick={() => goToPage(page + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
