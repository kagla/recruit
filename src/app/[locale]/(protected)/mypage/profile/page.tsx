"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  individualProfileSchema,
  corporateProfileSchema,
  type IndividualProfileInput,
  type CorporateProfileInput,
} from "@/lib/validations/profile";
import { REGIONS, JOB_TYPES, VISA_TYPES, KOREAN_LEVELS } from "@/lib/constants";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Upload, X, CheckCircle, AlertCircle, Loader2 } from "lucide-react";

type UserInfo = {
  id: number;
  name: string;
  userType: "INDIVIDUAL" | "CORPORATE" | "ADMIN";
};

type Completeness = {
  isComplete: boolean;
  filledCount: number;
  totalCount: number;
};

// ============================================
// Individual Profile Form
// ============================================

function IndividualProfileForm() {
  const t = useTranslations("seekers");
  const tp = useTranslations("profile");
  const tc = useTranslations("common");
  const tv = useTranslations("visa");
  const tr = useTranslations("regions");
  const tj = useTranslations("jobTypes");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [completeness, setCompleteness] = useState<Completeness | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [attachments, setAttachments] = useState<
    Array<{ id?: number; fileName: string; fileUrl: string; type: string }>
  >([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  const form = useForm<IndividualProfileInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(individualProfileSchema) as any,
    defaultValues: {
      nationality: "",
      gender: undefined,
      birthDate: "",
      visaType: undefined,
      visaExpiry: "",
      address: "",
      email: "",
      education: "",
      experience: "",
      skills: "",
      certifications: "",
      introduction: "",
      desiredSalary: "",
      desiredRegion: undefined,
      desiredJobType: undefined,
      availableDate: "",
      koreanLevel: undefined,
    },
  });

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch("/api/profiles/individual");
        const data = await res.json();

        if (data.profile) {
          const p = data.profile;
          form.reset({
            nationality: p.nationality || "",
            gender: p.gender || undefined,
            birthDate: p.birthDate || "",
            visaType: p.visaType || undefined,
            visaExpiry: p.visaExpiry || "",
            address: p.address || "",
            email: p.email || "",
            education: p.education || "",
            experience: p.experience || "",
            skills: p.skills || "",
            certifications: p.certifications || "",
            introduction: p.introduction || "",
            desiredSalary: p.desiredSalary || "",
            desiredRegion: p.desiredRegion || undefined,
            desiredJobType: p.desiredJobType || undefined,
            availableDate: p.availableDate || "",
            koreanLevel: p.koreanLevel || undefined,
          });
          setPhotoUrl(p.profileImage || null);
          setAttachments(p.attachments || []);
        }
        if (data.completeness) {
          setCompleteness(data.completeness);
        }
      } catch (error) {
        console.error("Failed to load profile:", error);
        toast.error("프로필을 불러오는데 실패했습니다.");
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [form]);

  const handlePhotoUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setUploadingPhoto(true);
      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json();

        if (data.success) {
          setPhotoUrl(data.file.url);
          toast.success("사진이 업로드되었습니다.");
        } else {
          toast.error(data.error || "업로드에 실패했습니다.");
        }
      } catch {
        toast.error("업로드에 실패했습니다.");
      } finally {
        setUploadingPhoto(false);
      }
    },
    []
  );

  const handleDocUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setUploadingDoc(true);
      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json();

        if (data.success) {
          setAttachments((prev) => [
            ...prev,
            {
              fileName: data.file.fileName,
              fileUrl: data.file.url,
              type: "document",
            },
          ]);
          toast.success("서류가 업로드되었습니다.");
        } else {
          toast.error(data.error || "업로드에 실패했습니다.");
        }
      } catch {
        toast.error("업로드에 실패했습니다.");
      } finally {
        setUploadingDoc(false);
      }
    },
    []
  );

  const removeAttachment = useCallback((index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  }, []);

  async function onSubmit(data: IndividualProfileInput) {
    setSaving(true);
    try {
      const res = await fetch("/api/profiles/individual", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          profileImage: photoUrl,
        }),
      });

      const result = await res.json();

      if (result.success) {
        setCompleteness(result.completeness);
        toast.success("프로필이 저장되었습니다.");
      } else {
        toast.error(result.error || "저장에 실패했습니다.");
      }
    } catch {
      toast.error("저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-muted animate-pulse rounded" />
        <div className="h-96 bg-muted animate-pulse rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{tp("editProfile")}</h1>
        {completeness && (
          <Badge
            variant={completeness.isComplete ? "default" : "secondary"}
            className="gap-1"
          >
            {completeness.isComplete ? (
              <CheckCircle className="h-3 w-3" />
            ) : (
              <AlertCircle className="h-3 w-3" />
            )}
            {completeness.filledCount}/{completeness.totalCount}
            {completeness.isComplete
              ? ` - ${tp("profileComplete")}`
              : ` - ${tp("profileIncomplete")}`}
          </Badge>
        )}
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Photo Upload */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{tp("uploadPhoto")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                {photoUrl ? (
                  <div className="relative h-24 w-24 rounded-full overflow-hidden border">
                    <img
                      src={photoUrl}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setPhotoUrl(null)}
                      className="absolute top-0 right-0 bg-destructive text-destructive-foreground rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <div className="h-24 w-24 rounded-full border-2 border-dashed flex items-center justify-center">
                    <Upload className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
                <div>
                  <label className="cursor-pointer">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={uploadingPhoto}
                      asChild
                    >
                      <span>
                        {uploadingPhoto && (
                          <Loader2 className="h-4 w-4 animate-spin mr-1" />
                        )}
                        {tp("uploadPhoto")}
                      </span>
                    </Button>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhotoUpload}
                    />
                  </label>
                  <p className="text-xs text-muted-foreground mt-1">
                    {tp("maxFileSize", { size: "5" })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{tp("resume")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="nationality"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("nationality")}</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("gender")}</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value || ""}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="MALE">{t("male")}</SelectItem>
                          <SelectItem value="FEMALE">{t("female")}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="birthDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("birthDate")}</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="visaType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("visaType")}</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value || ""}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {VISA_TYPES.map((visa) => (
                            <SelectItem key={visa} value={visa}>
                              {tv(visa)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="visaExpiry"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("visaExpiry")}</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="koreanLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("koreanLevel")}</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value || ""}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {KOREAN_LEVELS.map((level) => (
                            <SelectItem key={level} value={level}>
                              {level}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Separator />

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{tp("address")}</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{tp("email")}</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Separator />

              <FormField
                control={form.control}
                name="education"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("education")}</FormLabel>
                    <FormControl>
                      <Textarea rows={3} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="experience"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("experience")}</FormLabel>
                    <FormControl>
                      <Textarea rows={3} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="skills"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("skills")}</FormLabel>
                    <FormControl>
                      <Textarea rows={2} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="certifications"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("certifications")}</FormLabel>
                    <FormControl>
                      <Textarea rows={2} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="introduction"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("introduction")}</FormLabel>
                    <FormControl>
                      <Textarea rows={5} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="desiredSalary"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("desiredSalary")}</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0"
                          {...field}
                          onChange={(e) =>
                            field.onChange(
                              e.target.value ? Number(e.target.value) : ""
                            )
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="desiredRegion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("desiredRegion")}</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value || ""}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {REGIONS.map((region) => (
                            <SelectItem key={region} value={region}>
                              {tr(region)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="desiredJobType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("desiredJobType")}</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value || ""}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {JOB_TYPES.map((jobType) => (
                            <SelectItem key={jobType} value={jobType}>
                              {tj(jobType)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="availableDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("availableDate")}</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Document Attachments */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{tp("uploadDocument")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {attachments.map((att, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-md border p-2"
                >
                  <span className="text-sm truncate">{att.fileName}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 shrink-0"
                    onClick={() => removeAttachment(index)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}

              <label className="cursor-pointer">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploadingDoc}
                  asChild
                >
                  <span>
                    {uploadingDoc && (
                      <Loader2 className="h-4 w-4 animate-spin mr-1" />
                    )}
                    <Upload className="h-4 w-4 mr-1" />
                    {tp("uploadDocument")}
                  </span>
                </Button>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  className="hidden"
                  onChange={handleDocUpload}
                />
              </label>
              <p className="text-xs text-muted-foreground">
                {tp("maxFileSize", { size: "5" })}
              </p>
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex justify-end gap-2">
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin mr-1" />}
              {tc("save")}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

// ============================================
// Corporate Profile Form
// ============================================

function CorporateProfileForm() {
  const tp = useTranslations("profile");
  const tc = useTranslations("common");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [completeness, setCompleteness] = useState<Completeness | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const form = useForm<CorporateProfileInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(corporateProfileSchema) as any,
    defaultValues: {
      companyName: "",
      businessNumber: "",
      representativeName: "",
      industry: "",
      employeeCount: "",
      address: "",
      detailAddress: "",
      phone: "",
      email: "",
      website: "",
      description: "",
    },
  });

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch("/api/profiles/corporate");
        const data = await res.json();

        if (data.profile) {
          const p = data.profile;
          form.reset({
            companyName: p.companyName || "",
            businessNumber: p.businessNumber || "",
            representativeName: p.representativeName || "",
            industry: p.industry || "",
            employeeCount: p.employeeCount || "",
            address: p.address || "",
            detailAddress: p.detailAddress || "",
            phone: p.phone || "",
            email: p.email || "",
            website: p.website || "",
            description: p.description || "",
          });
          setLogoUrl(p.logoUrl || null);
        }
        if (data.completeness) {
          setCompleteness(data.completeness);
        }
      } catch (error) {
        console.error("Failed to load profile:", error);
        toast.error("프로필을 불러오는데 실패했습니다.");
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [form]);

  const handleLogoUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setUploadingLogo(true);
      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json();

        if (data.success) {
          setLogoUrl(data.file.url);
          toast.success("로고가 업로드되었습니다.");
        } else {
          toast.error(data.error || "업로드에 실패했습니다.");
        }
      } catch {
        toast.error("업로드에 실패했습니다.");
      } finally {
        setUploadingLogo(false);
      }
    },
    []
  );

  async function onSubmit(data: CorporateProfileInput) {
    setSaving(true);
    try {
      const res = await fetch("/api/profiles/corporate", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          logoUrl,
        }),
      });

      const result = await res.json();

      if (result.success) {
        setCompleteness(result.completeness);
        toast.success("프로필이 저장되었습니다.");
      } else {
        toast.error(result.error || "저장에 실패했습니다.");
      }
    } catch {
      toast.error("저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-muted animate-pulse rounded" />
        <div className="h-96 bg-muted animate-pulse rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{tp("companyInfo")}</h1>
        {completeness && (
          <Badge
            variant={completeness.isComplete ? "default" : "secondary"}
            className="gap-1"
          >
            {completeness.isComplete ? (
              <CheckCircle className="h-3 w-3" />
            ) : (
              <AlertCircle className="h-3 w-3" />
            )}
            {completeness.filledCount}/{completeness.totalCount}
            {completeness.isComplete
              ? ` - ${tp("profileComplete")}`
              : ` - ${tp("profileIncomplete")}`}
          </Badge>
        )}
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Logo Upload */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{tp("logo")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                {logoUrl ? (
                  <div className="relative h-24 w-24 rounded-lg overflow-hidden border">
                    <img
                      src={logoUrl}
                      alt="Company Logo"
                      className="h-full w-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => setLogoUrl(null)}
                      className="absolute top-0 right-0 bg-destructive text-destructive-foreground rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <div className="h-24 w-24 rounded-lg border-2 border-dashed flex items-center justify-center">
                    <Upload className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
                <div>
                  <label className="cursor-pointer">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={uploadingLogo}
                      asChild
                    >
                      <span>
                        {uploadingLogo && (
                          <Loader2 className="h-4 w-4 animate-spin mr-1" />
                        )}
                        {tp("uploadPhoto")}
                      </span>
                    </Button>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleLogoUpload}
                    />
                  </label>
                  <p className="text-xs text-muted-foreground mt-1">
                    {tp("maxFileSize", { size: "5" })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Company Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{tp("companyInfo")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="companyName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {tp("companyName")} <span className="text-destructive">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="businessNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {tp("businessNumber")} <span className="text-destructive">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="000-00-00000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="representativeName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{tp("representativeName")}</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="industry"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{tp("industry")}</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="employeeCount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{tp("employeeCount")}</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          onChange={(e) =>
                            field.onChange(
                              e.target.value ? Number(e.target.value) : ""
                            )
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{tp("phone")}</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Separator />

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{tp("address")}</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="detailAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{tp("detailAddress")}</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Separator />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{tp("email")}</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{tp("website")}</FormLabel>
                    <FormControl>
                      <Input placeholder="https://" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{tp("description")}</FormLabel>
                    <FormControl>
                      <Textarea rows={5} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex justify-end gap-2">
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin mr-1" />}
              {tc("save")}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

// ============================================
// Main Profile Page (auto-detect user type)
// ============================================

export default function ProfilePage() {
  const [userType, setUserType] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setUserType(data.user.userType);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-muted animate-pulse rounded" />
        <div className="h-96 bg-muted animate-pulse rounded-lg" />
      </div>
    );
  }

  if (userType === "INDIVIDUAL") {
    return <IndividualProfileForm />;
  }

  if (userType === "CORPORATE") {
    return <CorporateProfileForm />;
  }

  return null;
}
