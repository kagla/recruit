import { setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string; type?: string; search?: string }>;
};

export default async function AdminUsersPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const sp = await searchParams;
  const page = parseInt(sp.page || "1");
  const type = sp.type;
  const search = sp.search;
  const perPage = 20;

  const where = {
    ...(type && { userType: type as "INDIVIDUAL" | "CORPORATE" | "ADMIN" }),
    ...(search && {
      OR: [
        { name: { contains: search } },
        { phone: { contains: search } },
      ],
    }),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip: (page - 1) * perPage,
      take: perPage,
      orderBy: { createdAt: "desc" },
      include: {
        corporateProfile: { select: { tier: true, companyName: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  const totalPages = Math.ceil(total / perPage);

  const typeLabels: Record<string, string> = {
    INDIVIDUAL: "개인",
    CORPORATE: "기업",
    ADMIN: "관리자",
  };

  const tierLabels: Record<string, string> = {
    ASSOCIATE: "준회원",
    REGULAR: "정회원",
    SILVER: "실버",
    GOLD: "골드",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">회원 관리</h1>
        <span className="text-muted-foreground">총 {total}명</span>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <Link href="/admin/users">
          <Button variant={!type ? "default" : "outline"} size="sm">
            전체
          </Button>
        </Link>
        {["INDIVIDUAL", "CORPORATE", "ADMIN"].map((t) => (
          <Link key={t} href={`/admin/users?type=${t}`}>
            <Button
              variant={type === t ? "default" : "outline"}
              size="sm"
            >
              {typeLabels[t]}
            </Button>
          </Link>
        ))}
      </div>

      {/* User Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="p-3 text-left font-medium">ID</th>
                  <th className="p-3 text-left font-medium">이름</th>
                  <th className="p-3 text-left font-medium">번호</th>
                  <th className="p-3 text-left font-medium">유형</th>
                  <th className="p-3 text-left font-medium">등급</th>
                  <th className="p-3 text-left font-medium">상태</th>
                  <th className="p-3 text-left font-medium">가입일</th>
                  <th className="p-3 text-left font-medium">관리</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b hover:bg-muted/30">
                    <td className="p-3">{user.id}</td>
                    <td className="p-3 font-medium">{user.name}</td>
                    <td className="p-3 text-muted-foreground">{user.phone}</td>
                    <td className="p-3">
                      <Badge variant="outline">{typeLabels[user.userType]}</Badge>
                    </td>
                    <td className="p-3">
                      {user.corporateProfile && (
                        <Badge variant="secondary">
                          {tierLabels[user.corporateProfile.tier]}
                        </Badge>
                      )}
                    </td>
                    <td className="p-3">
                      <Badge
                        variant={user.isActive ? "default" : "destructive"}
                      >
                        {user.isActive ? "활성" : "비활성"}
                      </Badge>
                    </td>
                    <td className="p-3 text-muted-foreground">
                      {new Date(user.createdAt).toLocaleDateString("ko")}
                    </td>
                    <td className="p-3">
                      <Link href={`/admin/users/${user.id}`}>
                        <Button variant="ghost" size="sm">
                          상세
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link key={p} href={`/admin/users?page=${p}${type ? `&type=${type}` : ""}`}>
              <Button variant={p === page ? "default" : "outline"} size="sm">
                {p}
              </Button>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
