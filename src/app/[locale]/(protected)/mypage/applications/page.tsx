"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, FileText, Calendar, MapPin, Building2 } from "lucide-react";
import { useEffect, useState } from "react";

type Application = {
  id: number;
  status: string;
  coverLetter: string | null;
  interviewDate: string | null;
  createdAt: string;
  jobPosting?: {
    id: number;
    title: string;
    region: string;
    jobType: string;
    status: string;
    user?: {
      corporateProfile?: { companyName: string } | null;
    };
  };
  user?: {
    id: number;
    name: string;
    phone: string;
    individualProfile?: {
      nationality: string | null;
      visaType: string | null;
      koreanLevel: string | null;
    } | null;
  };
};

type UserInfo = {
  id: number;
  name: string;
  userType: "INDIVIDUAL" | "CORPORATE" | "ADMIN";
};

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  REVIEWED: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  ACCEPTED: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  REJECTED: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  INTERVIEW: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  CANCELLED: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};

export default function ApplicationsPage() {
  const t = useTranslations("application");
  const tm = useTranslations("mypage");
  const tc = useTranslations("common");
  const [applications, setApplications] = useState<Application[]>([]);
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    async function loadUser() {
      const res = await fetch("/api/auth/session");
      const data = await res.json();
      if (data.user) setUser(data.user);
    }
    loadUser();
  }, []);

  useEffect(() => {
    if (!user) return;

    async function loadApplications() {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: "20",
        });
        if (statusFilter !== "all") {
          params.set("status", statusFilter);
        }

        const res = await fetch(`/api/applications?${params}`);
        const data = await res.json();
        setApplications(data.applications || []);
        setTotalPages(data.pagination?.totalPages || 1);
      } catch (error) {
        console.error("Failed to load applications:", error);
      } finally {
        setLoading(false);
      }
    }
    loadApplications();
  }, [user, statusFilter, page]);

  const statusLabel = (status: string) => {
    const map: Record<string, string> = {
      PENDING: t("pending"),
      REVIEWED: t("reviewed"),
      ACCEPTED: t("accepted"),
      REJECTED: t("rejected"),
      INTERVIEW: t("interview"),
      CANCELLED: t("cancelled"),
    };
    return map[status] || status;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{tm("applications")}</h1>
        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체</SelectItem>
            <SelectItem value="PENDING">{t("pending")}</SelectItem>
            <SelectItem value="REVIEWED">{t("reviewed")}</SelectItem>
            <SelectItem value="INTERVIEW">{t("interview")}</SelectItem>
            <SelectItem value="ACCEPTED">{t("accepted")}</SelectItem>
            <SelectItem value="REJECTED">{t("rejected")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : applications.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">{tc("noResults")}</p>
          </CardContent>
        </Card>
      ) : user?.userType === "INDIVIDUAL" ? (
        /* Individual: My Applications */
        <div className="space-y-3">
          {applications.map((app) => (
            <Card key={app.id}>
              <CardContent className="py-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className={statusColors[app.status]}>
                        {statusLabel(app.status)}
                      </Badge>
                      {app.interviewDate && app.status === "INTERVIEW" && (
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(app.interviewDate).toLocaleDateString("ko-KR")}
                        </span>
                      )}
                    </div>
                    <Link href={`/jobs/${app.jobPosting?.id}`}>
                      <h3 className="font-semibold hover:text-primary truncate">
                        {app.jobPosting?.title}
                      </h3>
                    </Link>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                      {app.jobPosting?.user?.corporateProfile?.companyName && (
                        <span className="flex items-center gap-1">
                          <Building2 className="h-3 w-3" />
                          {app.jobPosting.user.corporateProfile.companyName}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {app.jobPosting?.region}
                      </span>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground shrink-0">
                    {new Date(app.createdAt).toLocaleDateString("ko-KR")}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        /* Corporate: Applications to my postings */
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>지원자</TableHead>
                  <TableHead>공고</TableHead>
                  <TableHead>국적/비자</TableHead>
                  <TableHead>{t("status")}</TableHead>
                  <TableHead>지원일</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((app) => (
                  <TableRow key={app.id}>
                    <TableCell className="font-medium">{app.user?.name}</TableCell>
                    <TableCell className="max-w-48 truncate">
                      {app.jobPosting?.title}
                    </TableCell>
                    <TableCell className="text-sm">
                      {app.user?.individualProfile?.nationality || "-"}
                      {app.user?.individualProfile?.visaType && (
                        <span className="text-muted-foreground ml-1">
                          ({app.user.individualProfile.visaType})
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={statusColors[app.status]}>
                        {statusLabel(app.status)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(app.createdAt).toLocaleDateString("ko-KR")}
                    </TableCell>
                    <TableCell>
                      <Link href={`/mypage/postings/${app.jobPosting?.id}/applicants`}>
                        <Button variant="ghost" size="sm">
                          관리
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            이전
          </Button>
          <span className="flex items-center text-sm text-muted-foreground">
            {page} / {totalPages} {tc("page")}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            다음
          </Button>
        </div>
      )}
    </div>
  );
}
