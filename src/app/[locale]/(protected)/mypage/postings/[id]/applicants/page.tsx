"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Loader2,
  Users,
  Calendar,
  Phone,
  Globe,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import { useEffect, useState, use } from "react";
import { toast } from "sonner";

type Applicant = {
  id: number;
  status: string;
  coverLetter: string | null;
  interviewDate: string | null;
  interviewNote: string | null;
  rejectReason: string | null;
  createdAt: string;
  user: {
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

type PostingInfo = {
  id: number;
  title: string;
};

type Props = {
  params: Promise<{ id: string }>;
};

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  REVIEWED: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  ACCEPTED: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  REJECTED: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  INTERVIEW: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  CANCELLED: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};

export default function ApplicantsPage({ params }: Props) {
  const { id } = use(params);
  const t = useTranslations("application");
  const tc = useTranslations("common");
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [posting, setPosting] = useState<PostingInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<"interview" | "reject" | null>(null);
  const [interviewDate, setInterviewDate] = useState("");
  const [interviewNote, setInterviewNote] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [updating, setUpdating] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    async function loadData() {
      try {
        // Load posting info
        const postingRes = await fetch(`/api/postings/${id}`);
        const postingData = await postingRes.json();
        if (postingData.posting) {
          setPosting({ id: postingData.posting.id, title: postingData.posting.title });
        }

        // Load applicants
        const params = new URLSearchParams({ postingId: id });
        if (statusFilter !== "all") params.set("status", statusFilter);
        const res = await fetch(`/api/applications?${params}`);
        const data = await res.json();
        setApplicants(data.applications || []);
      } catch (error) {
        console.error("Failed to load applicants:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id, statusFilter]);

  const updateStatus = async (applicationId: number, status: string, extra?: Record<string, unknown>) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/applications/${applicationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, ...extra }),
      });

      if (res.ok) {
        setApplicants((prev) =>
          prev.map((a) =>
            a.id === applicationId ? { ...a, status, ...extra } : a
          )
        );
        toast.success("상태가 변경되었습니다.");
        setDialogOpen(false);
      } else {
        const data = await res.json();
        toast.error(data.error || "오류가 발생했습니다.");
      }
    } catch {
      toast.error("서버 오류가 발생했습니다.");
    } finally {
      setUpdating(false);
    }
  };

  const openInterviewDialog = (applicant: Applicant) => {
    setSelectedApplicant(applicant);
    setDialogType("interview");
    setInterviewDate(applicant.interviewDate?.split("T")[0] || "");
    setInterviewNote(applicant.interviewNote || "");
    setDialogOpen(true);
  };

  const openRejectDialog = (applicant: Applicant) => {
    setSelectedApplicant(applicant);
    setDialogType("reject");
    setRejectReason(applicant.rejectReason || "");
    setDialogOpen(true);
  };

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
      <div>
        <Link href="/mypage/postings" className="text-sm text-muted-foreground hover:text-primary">
          ← {tc("back")}
        </Link>
        <h1 className="text-2xl font-bold mt-2">
          지원자 관리
        </h1>
        {posting && (
          <p className="text-muted-foreground">{posting.title}</p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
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
        <span className="text-sm text-muted-foreground">
          총 {applicants.length}명
        </span>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : applicants.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">{tc("noResults")}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {applicants.map((applicant) => (
            <Card key={applicant.id}>
              <CardContent className="py-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">{applicant.user.name}</h3>
                      <Badge className={statusColors[applicant.status]}>
                        {statusLabel(applicant.status)}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {applicant.user.phone}
                      </span>
                      {applicant.user.individualProfile?.nationality && (
                        <span className="flex items-center gap-1">
                          <Globe className="h-3 w-3" />
                          {applicant.user.individualProfile.nationality}
                        </span>
                      )}
                      {applicant.user.individualProfile?.visaType && (
                        <span>
                          {applicant.user.individualProfile.visaType}
                        </span>
                      )}
                      {applicant.user.individualProfile?.koreanLevel && (
                        <span>
                          한국어: {applicant.user.individualProfile.koreanLevel}
                        </span>
                      )}
                    </div>

                    {applicant.interviewDate && applicant.status === "INTERVIEW" && (
                      <div className="flex items-center gap-1 text-sm text-purple-600 dark:text-purple-400 mt-2">
                        <Calendar className="h-3 w-3" />
                        면접일: {new Date(applicant.interviewDate).toLocaleDateString("ko-KR")}
                      </div>
                    )}

                    {applicant.coverLetter && (
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                        {applicant.coverLetter}
                      </p>
                    )}

                    <p className="text-xs text-muted-foreground mt-2">
                      지원일: {new Date(applicant.createdAt).toLocaleDateString("ko-KR")}
                    </p>
                  </div>

                  <div className="flex flex-row sm:flex-col gap-1 shrink-0">
                    {applicant.status === "PENDING" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateStatus(applicant.id, "REVIEWED")}
                      >
                        <Clock className="h-3 w-3 mr-1" />
                        {t("reviewed")}
                      </Button>
                    )}
                    {["PENDING", "REVIEWED"].includes(applicant.status) && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openInterviewDialog(applicant)}
                        >
                          <Calendar className="h-3 w-3 mr-1" />
                          {t("setInterview")}
                        </Button>
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => updateStatus(applicant.id, "ACCEPTED")}
                        >
                          <CheckCircle className="h-3 w-3 mr-1" />
                          {t("accept")}
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => openRejectDialog(applicant)}
                        >
                          <XCircle className="h-3 w-3 mr-1" />
                          {t("reject")}
                        </Button>
                      </>
                    )}
                    {applicant.status === "INTERVIEW" && (
                      <>
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => updateStatus(applicant.id, "ACCEPTED")}
                        >
                          <CheckCircle className="h-3 w-3 mr-1" />
                          {t("accept")}
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => openRejectDialog(applicant)}
                        >
                          <XCircle className="h-3 w-3 mr-1" />
                          {t("reject")}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Interview Dialog */}
      <Dialog open={dialogOpen && dialogType === "interview"} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("setInterview")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{t("interviewDate")}</Label>
              <Input
                type="datetime-local"
                value={interviewDate}
                onChange={(e) => setInterviewDate(e.target.value)}
              />
            </div>
            <div>
              <Label>{t("interviewNote")}</Label>
              <Textarea
                value={interviewNote}
                onChange={(e) => setInterviewNote(e.target.value)}
                placeholder="면접 관련 메모를 입력하세요"
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                {tc("cancel")}
              </Button>
              <Button
                onClick={() => {
                  if (!selectedApplicant || !interviewDate) return;
                  updateStatus(selectedApplicant.id, "INTERVIEW", {
                    interviewDate: new Date(interviewDate).toISOString(),
                    interviewNote,
                  });
                }}
                disabled={updating || !interviewDate}
              >
                {updating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {tc("confirm")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={dialogOpen && dialogType === "reject"} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("reject")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{t("rejectReason")}</Label>
              <Textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="불합격 사유를 입력하세요 (선택사항)"
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                {tc("cancel")}
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  if (!selectedApplicant) return;
                  updateStatus(selectedApplicant.id, "REJECTED", {
                    rejectReason,
                  });
                }}
                disabled={updating}
              >
                {updating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {t("reject")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
