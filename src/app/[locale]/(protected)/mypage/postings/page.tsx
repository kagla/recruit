"use client";

import { useTranslations } from "next-intl";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Loader2,
  Plus,
  Briefcase,
  MoreHorizontal,
  Eye,
  Edit,
  Users,
  XCircle,
  CheckCircle,
} from "lucide-react";
import { useEffect, useState } from "react";

type Posting = {
  id: number;
  title: string;
  region: string;
  jobType: string;
  status: string;
  viewCount: number;
  _count?: { applications: number };
  createdAt: string;
  expiresAt: string | null;
};

export default function PostingsPage() {
  const tm = useTranslations("mypage");
  const tj = useTranslations("jobs");
  const tc = useTranslations("common");
  const tr = useTranslations("regions");
  const [postings, setPostings] = useState<Posting[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    async function loadPostings() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (statusFilter !== "all") params.set("status", statusFilter);

        const res = await fetch(`/api/postings/my?${params}`);
        const data = await res.json();
        setPostings(data.postings || []);
      } catch (error) {
        console.error("Failed to load postings:", error);
      } finally {
        setLoading(false);
      }
    }
    loadPostings();
  }, [statusFilter]);

  const handleStatusChange = async (postingId: number, newStatus: string) => {
    try {
      const res = await fetch(`/api/postings/${postingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setPostings((prev) =>
          prev.map((p) => (p.id === postingId ? { ...p, status: newStatus } : p))
        );
      }
    } catch (error) {
      console.error("Failed to update posting status:", error);
    }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">{tj("active")}</Badge>;
      case "CLOSED":
        return <Badge variant="secondary">{tj("closed")}</Badge>;
      case "EXPIRED":
        return <Badge variant="outline">{tj("expired")}</Badge>;
      case "DRAFT":
        return <Badge variant="outline" className="border-dashed">{tj("draft")}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{tm("postings")}</h1>
        <div className="flex items-center gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">전체</SelectItem>
              <SelectItem value="ACTIVE">{tj("active")}</SelectItem>
              <SelectItem value="DRAFT">{tj("draft")}</SelectItem>
              <SelectItem value="CLOSED">{tj("closed")}</SelectItem>
              <SelectItem value="EXPIRED">{tj("expired")}</SelectItem>
            </SelectContent>
          </Select>
          <Link href="/mypage/postings/new">
            <Button size="sm">
              <Plus className="h-4 w-4 mr-1" />
              {tm("newPosting")}
            </Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : postings.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">{tc("noResults")}</p>
            <Link href="/mypage/postings/new">
              <Button className="mt-4">
                <Plus className="h-4 w-4 mr-1" />
                {tm("newPosting")}
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[200px]">공고 제목</TableHead>
                  <TableHead>지역</TableHead>
                  <TableHead>상태</TableHead>
                  <TableHead className="text-center">
                    <Eye className="h-4 w-4 inline" />
                  </TableHead>
                  <TableHead className="text-center">
                    <Users className="h-4 w-4 inline" />
                  </TableHead>
                  <TableHead>등록일</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {postings.map((posting) => (
                  <TableRow key={posting.id}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/jobs/${posting.id}`}
                        className="hover:text-primary"
                      >
                        {posting.title}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm">
                      {tr(posting.region as Parameters<typeof tr>[0])}
                    </TableCell>
                    <TableCell>{statusBadge(posting.status)}</TableCell>
                    <TableCell className="text-center text-sm">
                      {posting.viewCount}
                    </TableCell>
                    <TableCell className="text-center text-sm">
                      {posting._count?.applications || 0}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(posting.createdAt).toLocaleDateString("ko-KR")}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <Link href={`/mypage/postings/${posting.id}`}>
                            <DropdownMenuItem>
                              <Edit className="h-4 w-4 mr-2" />
                              {tc("edit")}
                            </DropdownMenuItem>
                          </Link>
                          <Link href={`/mypage/postings/${posting.id}/applicants`}>
                            <DropdownMenuItem>
                              <Users className="h-4 w-4 mr-2" />
                              지원자 관리
                            </DropdownMenuItem>
                          </Link>
                          {posting.status === "DRAFT" && (
                            <DropdownMenuItem onClick={() => handleStatusChange(posting.id, "ACTIVE")}>
                              <CheckCircle className="h-4 w-4 mr-2" />
                              게시하기
                            </DropdownMenuItem>
                          )}
                          {posting.status === "ACTIVE" && (
                            <DropdownMenuItem onClick={() => handleStatusChange(posting.id, "CLOSED")}>
                              <XCircle className="h-4 w-4 mr-2" />
                              마감하기
                            </DropdownMenuItem>
                          )}
                          {posting.status === "CLOSED" && (
                            <DropdownMenuItem onClick={() => handleStatusChange(posting.id, "ACTIVE")}>
                              <CheckCircle className="h-4 w-4 mr-2" />
                              재게시
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
