"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { REGIONS, JOB_TYPES, VISA_TYPES, SALARY_TYPES } from "@/lib/constants";
import { toast } from "sonner";

export default function NewPostingPage() {
  const tm = useTranslations("mypage");
  const tj = useTranslations("jobs");
  const tc = useTranslations("common");
  const tr = useTranslations("regions");
  const tjt = useTranslations("jobTypes");
  const tv = useTranslations("visa");
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    requirements: "",
    benefits: "",
    region: "",
    detailAddress: "",
    jobType: "",
    visaTypes: [] as string[],
    salaryMin: "",
    salaryMax: "",
    salaryType: "monthly",
    workingHours: "",
    workingDays: "",
    dormitory: false,
    meals: false,
    insurance: false,
    expiresAt: "",
  });

  const handleChange = (field: string, value: string | boolean | string[]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const toggleVisaType = (visa: string) => {
    setForm((prev) => ({
      ...prev,
      visaTypes: prev.visaTypes.includes(visa)
        ? prev.visaTypes.filter((v) => v !== visa)
        : [...prev.visaTypes, visa],
    }));
  };

  const handleSubmit = async (status: "DRAFT" | "ACTIVE") => {
    if (!form.title || !form.description || !form.region || !form.jobType) {
      toast.error("필수 항목을 모두 입력해주세요.");
      return;
    }

    if (form.visaTypes.length === 0) {
      toast.error("비자 종류를 선택해주세요.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/postings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          salaryMin: form.salaryMin ? parseInt(form.salaryMin) : null,
          salaryMax: form.salaryMax ? parseInt(form.salaryMax) : null,
          visaTypes: form.visaTypes.join(","),
          expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
          status,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(status === "DRAFT" ? "임시저장되었습니다." : "공고가 등록되었습니다.");
        router.push("/mypage/postings");
      } else {
        toast.error(data.error || "오류가 발생했습니다.");
      }
    } catch {
      toast.error("서버 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{tm("newPosting")}</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">기본 정보</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>{tj("title")} *</Label>
            <Input
              value={form.title}
              onChange={(e) => handleChange("title", e.target.value)}
              placeholder="공고 제목을 입력하세요"
              maxLength={200}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>{tj("region")} *</Label>
              <Select value={form.region} onValueChange={(v) => handleChange("region", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="지역 선택" />
                </SelectTrigger>
                <SelectContent>
                  {REGIONS.map((region) => (
                    <SelectItem key={region} value={region}>
                      {tr(region)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>{tj("jobType")} *</Label>
              <Select value={form.jobType} onValueChange={(v) => handleChange("jobType", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="업종 선택" />
                </SelectTrigger>
                <SelectContent>
                  {JOB_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {tjt(type)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>상세주소</Label>
            <Input
              value={form.detailAddress}
              onChange={(e) => handleChange("detailAddress", e.target.value)}
              placeholder="상세 주소를 입력하세요"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{tj("visaType")} *</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {VISA_TYPES.map((visa) => (
              <Button
                key={visa}
                type="button"
                variant={form.visaTypes.includes(visa) ? "default" : "outline"}
                size="sm"
                onClick={() => toggleVisaType(visa)}
              >
                {tv(visa)}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{tj("salary")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label>급여 유형</Label>
              <Select value={form.salaryType} onValueChange={(v) => handleChange("salaryType", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SALARY_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {tj(type)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>최소 급여</Label>
              <Input
                type="number"
                value={form.salaryMin}
                onChange={(e) => handleChange("salaryMin", e.target.value)}
                placeholder="0"
              />
            </div>
            <div>
              <Label>최대 급여</Label>
              <Input
                type="number"
                value={form.salaryMax}
                onChange={(e) => handleChange("salaryMax", e.target.value)}
                placeholder="0"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">근무 조건</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>{tj("workingHours")}</Label>
              <Input
                value={form.workingHours}
                onChange={(e) => handleChange("workingHours", e.target.value)}
                placeholder="예: 09:00 ~ 18:00"
              />
            </div>
            <div>
              <Label>{tj("workingDays")}</Label>
              <Input
                value={form.workingDays}
                onChange={(e) => handleChange("workingDays", e.target.value)}
                placeholder="예: 월~금"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6">
            <div className="flex items-center gap-2">
              <Checkbox
                id="dormitory"
                checked={form.dormitory}
                onCheckedChange={(v) => handleChange("dormitory", !!v)}
              />
              <Label htmlFor="dormitory">{tj("dormitory")}</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="meals"
                checked={form.meals}
                onCheckedChange={(v) => handleChange("meals", !!v)}
              />
              <Label htmlFor="meals">{tj("meals")}</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="insurance"
                checked={form.insurance}
                onCheckedChange={(v) => handleChange("insurance", !!v)}
              />
              <Label htmlFor="insurance">{tj("insurance")}</Label>
            </div>
          </div>

          <div>
            <Label>{tj("deadline")}</Label>
            <Input
              type="date"
              value={form.expiresAt}
              onChange={(e) => handleChange("expiresAt", e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">상세 내용</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>{tj("description")} *</Label>
            <Textarea
              value={form.description}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="업무 내용을 자세히 설명해주세요"
              rows={6}
            />
          </div>

          <div>
            <Label>{tj("requirements")}</Label>
            <Textarea
              value={form.requirements}
              onChange={(e) => handleChange("requirements", e.target.value)}
              placeholder="필요한 자격 요건을 입력해주세요"
              rows={4}
            />
          </div>

          <div>
            <Label>{tj("benefits")}</Label>
            <Textarea
              value={form.benefits}
              onChange={(e) => handleChange("benefits", e.target.value)}
              placeholder="복리후생을 입력해주세요"
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => router.push("/mypage/postings")}>
          {tc("cancel")}
        </Button>
        <Button variant="secondary" onClick={() => handleSubmit("DRAFT")} disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          {tj("draft")}
        </Button>
        <Button onClick={() => handleSubmit("ACTIVE")} disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          {tj("postJob")}
        </Button>
      </div>
    </div>
  );
}
