import { setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string; status?: string }>;
};

export default async function AdminPostingsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const page = parseInt(sp.page || "1");
  const status = sp.status;
  const perPage = 20;

  const where = {
    ...(status && { status: status as "ACTIVE" | "CLOSED" | "DRAFT" | "EXPIRED" }),
  };

  const [postings, total] = await Promise.all([
    prisma.jobPosting.findMany({
      where,
      skip: (page - 1) * perPage,
      take: perPage,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            name: true,
            corporateProfile: { select: { companyName: true } },
          },
        },
        _count: { select: { applications: true } },
      },
    }),
    prisma.jobPosting.count({ where }),
  ]);

  const totalPages = Math.ceil(total / perPage);

  const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    ACTIVE: { label: "진행중", variant: "default" },
    CLOSED: { label: "마감", variant: "secondary" },
    DRAFT: { label: "임시저장", variant: "outline" },
    EXPIRED: { label: "만료", variant: "destructive" },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">공고 관리</h1>
        <span className="text-muted-foreground">총 {total}건</span>
      </div>

      <div className="flex gap-2 flex-wrap">
        <Link href="/admin/postings">
          <Button variant={!status ? "default" : "outline"} size="sm">전체</Button>
        </Link>
        {Object.entries(statusLabels).map(([key, val]) => (
          <Link key={key} href={`/admin/postings?status=${key}`}>
            <Button variant={status === key ? "default" : "outline"} size="sm">{val.label}</Button>
          </Link>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="p-3 text-left font-medium">ID</th>
                  <th className="p-3 text-left font-medium">제목</th>
                  <th className="p-3 text-left font-medium">회사</th>
                  <th className="p-3 text-left font-medium">지역</th>
                  <th className="p-3 text-left font-medium">상태</th>
                  <th className="p-3 text-left font-medium">지원자</th>
                  <th className="p-3 text-left font-medium">조회</th>
                  <th className="p-3 text-left font-medium">등록일</th>
                </tr>
              </thead>
              <tbody>
                {postings.map((posting) => {
                  const st = statusLabels[posting.status];
                  return (
                    <tr key={posting.id} className="border-b hover:bg-muted/30">
                      <td className="p-3">{posting.id}</td>
                      <td className="p-3 font-medium max-w-[200px] truncate">
                        {posting.title}
                      </td>
                      <td className="p-3 text-muted-foreground">
                        {posting.user.corporateProfile?.companyName || posting.user.name}
                      </td>
                      <td className="p-3">{posting.region}</td>
                      <td className="p-3">
                        <Badge variant={st?.variant || "outline"}>
                          {st?.label || posting.status}
                        </Badge>
                      </td>
                      <td className="p-3">{posting._count.applications}</td>
                      <td className="p-3">{posting.viewCount}</td>
                      <td className="p-3 text-muted-foreground">
                        {new Date(posting.createdAt).toLocaleDateString("ko")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => i + 1).map((p) => (
            <Link key={p} href={`/admin/postings?page=${p}${status ? `&status=${status}` : ""}`}>
              <Button variant={p === page ? "default" : "outline"} size="sm">{p}</Button>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
