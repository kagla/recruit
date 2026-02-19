import { setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminVisaInfoPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const pages = await prisma.visaInfoPage.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">비자정보 관리</h1>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="p-3 text-left font-medium">ID</th>
                  <th className="p-3 text-left font-medium">Slug</th>
                  <th className="p-3 text-left font-medium">제목 (한국어)</th>
                  <th className="p-3 text-left font-medium">제목 (영어)</th>
                  <th className="p-3 text-left font-medium">상태</th>
                  <th className="p-3 text-left font-medium">순서</th>
                </tr>
              </thead>
              <tbody>
                {pages.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-muted-foreground">
                      등록된 비자정보 페이지가 없습니다. 기본 비자정보는 코드에 내장되어 있습니다.
                    </td>
                  </tr>
                ) : (
                  pages.map((page) => (
                    <tr key={page.id} className="border-b hover:bg-muted/30">
                      <td className="p-3">{page.id}</td>
                      <td className="p-3 font-mono text-xs">{page.slug}</td>
                      <td className="p-3">{page.titleKo}</td>
                      <td className="p-3">{page.titleEn}</td>
                      <td className="p-3">
                        <Badge variant={page.isPublished ? "default" : "secondary"}>
                          {page.isPublished ? "공개" : "비공개"}
                        </Badge>
                      </td>
                      <td className="p-3">{page.sortOrder}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">
        * 비자정보 페이지는 기본적으로 코드에 내장되어 있으며, DB에 등록된 페이지가 우선 표시됩니다.
      </p>
    </div>
  );
}
