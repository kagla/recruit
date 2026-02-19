"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Bookmark, MapPin, Building2, Clock, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

type BookmarkItem = {
  id: number;
  createdAt: string;
  jobPosting: {
    id: number;
    title: string;
    region: string;
    jobType: string;
    salaryMin: number | null;
    salaryMax: number | null;
    salaryType: string | null;
    status: string;
    expiresAt: string | null;
    user: {
      corporateProfile?: { companyName: string } | null;
    };
  };
};

export default function BookmarksPage() {
  const tm = useTranslations("mypage");
  const tj = useTranslations("jobs");
  const tc = useTranslations("common");
  const tr = useTranslations("regions");
  const tjt = useTranslations("jobTypes");
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBookmarks() {
      try {
        const res = await fetch("/api/bookmarks");
        const data = await res.json();
        setBookmarks(data.bookmarks || []);
      } catch (error) {
        console.error("Failed to load bookmarks:", error);
      } finally {
        setLoading(false);
      }
    }
    loadBookmarks();
  }, []);

  const handleRemoveBookmark = async (bookmarkId: number) => {
    try {
      await fetch(`/api/bookmarks/${bookmarkId}`, { method: "DELETE" });
      setBookmarks((prev) => prev.filter((b) => b.id !== bookmarkId));
    } catch (error) {
      console.error("Failed to remove bookmark:", error);
    }
  };

  const formatSalary = (min: number | null, max: number | null, type: string | null) => {
    if (!min && !max) return "-";
    const typeLabel = type === "monthly" ? tj("monthly") : type === "hourly" ? tj("hourly") : tj("yearly");
    if (min && max) return `${typeLabel} ${min.toLocaleString()} ~ ${max.toLocaleString()}${tc("won")}`;
    if (min) return `${typeLabel} ${min.toLocaleString()}${tc("won")} ~`;
    return `${typeLabel} ~ ${max?.toLocaleString()}${tc("won")}`;
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return <Badge variant="default">{tj("active")}</Badge>;
      case "CLOSED":
        return <Badge variant="secondary">{tj("closed")}</Badge>;
      case "EXPIRED":
        return <Badge variant="outline">{tj("expired")}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">{tm("bookmarks")}</h1>
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{tm("bookmarks")}</h1>

      {bookmarks.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Bookmark className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">{tc("noResults")}</p>
            <Link href="/jobs">
              <Button className="mt-4" variant="outline">
                {tj("title")}
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {bookmarks.map((bookmark) => (
            <Card key={bookmark.id}>
              <CardContent className="py-4">
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {statusBadge(bookmark.jobPosting.status)}
                    </div>
                    <Link href={`/jobs/${bookmark.jobPosting.id}`}>
                      <h3 className="font-semibold hover:text-primary truncate">
                        {bookmark.jobPosting.title}
                      </h3>
                    </Link>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mt-1">
                      {bookmark.jobPosting.user?.corporateProfile?.companyName && (
                        <span className="flex items-center gap-1">
                          <Building2 className="h-3 w-3" />
                          {bookmark.jobPosting.user.corporateProfile.companyName}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {tr(bookmark.jobPosting.region as Parameters<typeof tr>[0])}
                      </span>
                      <span>{tjt(bookmark.jobPosting.jobType as Parameters<typeof tjt>[0])}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm mt-1">
                      <span>
                        {formatSalary(
                          bookmark.jobPosting.salaryMin,
                          bookmark.jobPosting.salaryMax,
                          bookmark.jobPosting.salaryType
                        )}
                      </span>
                      {bookmark.jobPosting.expiresAt && (
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {new Date(bookmark.jobPosting.expiresAt).toLocaleDateString("ko-KR")}
                        </span>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0 text-muted-foreground hover:text-red-500"
                    onClick={() => handleRemoveBookmark(bookmark.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
