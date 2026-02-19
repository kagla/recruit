"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Link } from "@/i18n/navigation";

interface UserDetail {
  id: number;
  name: string;
  phone: string;
  userType: string;
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  corporateProfile?: {
    tier: string;
    companyName: string;
    businessNumber: string;
    membershipExpiry: string | null;
  };
  individualProfile?: {
    nationality: string | null;
    visaType: string | null;
    isResumeComplete: boolean;
    isSeekingActive: boolean;
  };
}

export default function AdminUserDetailPage() {
  const params = useParams();
  const [user, setUser] = useState<UserDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/admin/users/${params.id}`)
      .then((res) => res.json())
      .then((data) => setUser(data.user))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <div>회원을 찾을 수 없습니다.</div>;
  }

  const typeLabels: Record<string, string> = {
    INDIVIDUAL: "개인회원",
    CORPORATE: "기업회원",
    ADMIN: "관리자",
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <Link href="/admin/users">
        <Button variant="ghost" size="sm" className="gap-1">
          <ArrowLeft className="h-4 w-4" />
          회원 목록
        </Button>
      </Link>

      <h1 className="text-2xl font-bold">회원 상세 - {user.name}</h1>

      <Card>
        <CardHeader>
          <CardTitle>기본 정보</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">ID:</span> {user.id}
            </div>
            <div>
              <span className="text-muted-foreground">이름:</span> {user.name}
            </div>
            <div>
              <span className="text-muted-foreground">전화번호:</span> {user.phone}
            </div>
            <div>
              <span className="text-muted-foreground">유형:</span>{" "}
              <Badge variant="outline">{typeLabels[user.userType]}</Badge>
            </div>
            <div>
              <span className="text-muted-foreground">상태:</span>{" "}
              <Badge variant={user.isActive ? "default" : "destructive"}>
                {user.isActive ? "활성" : "비활성"}
              </Badge>
            </div>
            <div>
              <span className="text-muted-foreground">가입일:</span>{" "}
              {new Date(user.createdAt).toLocaleString("ko")}
            </div>
            <div>
              <span className="text-muted-foreground">마지막 로그인:</span>{" "}
              {user.lastLoginAt
                ? new Date(user.lastLoginAt).toLocaleString("ko")
                : "-"}
            </div>
          </div>
        </CardContent>
      </Card>

      {user.corporateProfile && (
        <Card>
          <CardHeader>
            <CardTitle>기업 정보</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <span className="text-muted-foreground">회사명:</span>{" "}
              {user.corporateProfile.companyName || "-"}
            </div>
            <div>
              <span className="text-muted-foreground">사업자번호:</span>{" "}
              {user.corporateProfile.businessNumber || "-"}
            </div>
            <div>
              <span className="text-muted-foreground">등급:</span>{" "}
              <Badge variant="secondary">{user.corporateProfile.tier}</Badge>
            </div>
            <div>
              <span className="text-muted-foreground">멤버십 만료:</span>{" "}
              {user.corporateProfile.membershipExpiry
                ? new Date(user.corporateProfile.membershipExpiry).toLocaleDateString("ko")
                : "없음"}
            </div>
          </CardContent>
        </Card>
      )}

      {user.individualProfile && (
        <Card>
          <CardHeader>
            <CardTitle>개인 정보</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <span className="text-muted-foreground">국적:</span>{" "}
              {user.individualProfile.nationality || "-"}
            </div>
            <div>
              <span className="text-muted-foreground">비자:</span>{" "}
              {user.individualProfile.visaType || "-"}
            </div>
            <div>
              <span className="text-muted-foreground">이력서:</span>{" "}
              <Badge variant={user.individualProfile.isResumeComplete ? "default" : "secondary"}>
                {user.individualProfile.isResumeComplete ? "완성" : "미완성"}
              </Badge>
            </div>
            <div>
              <span className="text-muted-foreground">구직상태:</span>{" "}
              <Badge variant={user.individualProfile.isSeekingActive ? "default" : "secondary"}>
                {user.individualProfile.isSeekingActive ? "활성" : "비활성"}
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <Card>
        <CardHeader>
          <CardTitle>관리 작업</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-3">
          <Button
            variant={user.isActive ? "destructive" : "default"}
            size="sm"
            onClick={async () => {
              await fetch(`/api/admin/users/${user.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ isActive: !user.isActive }),
              });
              window.location.reload();
            }}
          >
            {user.isActive ? "비활성화" : "활성화"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
