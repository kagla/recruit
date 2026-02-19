import { z } from "zod";
import { REGIONS, JOB_TYPES, VISA_TYPES, KOREAN_LEVELS } from "@/lib/constants";

// ============================================
// Individual Profile Schema
// ============================================

export const individualProfileSchema = z.object({
  nationality: z
    .string()
    .min(1, "국적을 입력하세요")
    .max(50)
    .optional()
    .or(z.literal("")),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]).optional(),
  birthDate: z.string().optional().or(z.literal("")),
  visaType: z
    .enum(VISA_TYPES as unknown as [string, ...string[]])
    .optional(),
  visaExpiry: z.string().optional().or(z.literal("")),
  address: z.string().max(500).optional().or(z.literal("")),
  email: z
    .string()
    .email("올바른 이메일을 입력하세요")
    .max(255)
    .optional()
    .or(z.literal("")),
  education: z.string().optional().or(z.literal("")),
  experience: z.string().optional().or(z.literal("")),
  skills: z.string().optional().or(z.literal("")),
  certifications: z.string().optional().or(z.literal("")),
  introduction: z.string().optional().or(z.literal("")),
  desiredSalary: z.coerce.number().int().positive().optional().or(z.literal("")),
  desiredRegion: z
    .enum(REGIONS as unknown as [string, ...string[]])
    .optional()
    .or(z.literal("")),
  desiredJobType: z
    .enum(JOB_TYPES as unknown as [string, ...string[]])
    .optional()
    .or(z.literal("")),
  availableDate: z.string().optional().or(z.literal("")),
  koreanLevel: z
    .enum(KOREAN_LEVELS as unknown as [string, ...string[]])
    .optional()
    .or(z.literal("")),
});

export type IndividualProfileInput = z.infer<typeof individualProfileSchema>;

// ============================================
// Corporate Profile Schema
// ============================================

export const corporateProfileSchema = z.object({
  companyName: z
    .string()
    .min(1, "회사명을 입력하세요")
    .max(200, "회사명은 200자 이내로 입력하세요"),
  businessNumber: z
    .string()
    .min(1, "사업자등록번호를 입력하세요")
    .max(20),
  representativeName: z.string().max(100).optional().or(z.literal("")),
  industry: z.string().max(100).optional().or(z.literal("")),
  employeeCount: z.coerce.number().int().positive().optional().or(z.literal("")),
  address: z.string().max(500).optional().or(z.literal("")),
  detailAddress: z.string().max(500).optional().or(z.literal("")),
  phone: z.string().max(20).optional().or(z.literal("")),
  email: z
    .string()
    .email("올바른 이메일을 입력하세요")
    .max(255)
    .optional()
    .or(z.literal("")),
  website: z.string().max(500).optional().or(z.literal("")),
  description: z.string().optional().or(z.literal("")),
});

export type CorporateProfileInput = z.infer<typeof corporateProfileSchema>;

// ============================================
// Completeness check helpers
// ============================================

const INDIVIDUAL_REQUIRED_FIELDS = [
  "nationality",
  "gender",
  "birthDate",
  "visaType",
  "education",
  "experience",
  "introduction",
  "desiredRegion",
  "desiredJobType",
  "koreanLevel",
] as const;

const CORPORATE_REQUIRED_FIELDS = [
  "companyName",
  "businessNumber",
  "representativeName",
  "industry",
  "address",
  "phone",
  "email",
  "description",
] as const;

export function checkIndividualCompleteness(
  profile: Record<string, unknown>
): { isComplete: boolean; filledCount: number; totalCount: number } {
  const totalCount = INDIVIDUAL_REQUIRED_FIELDS.length;
  let filledCount = 0;

  for (const field of INDIVIDUAL_REQUIRED_FIELDS) {
    const value = profile[field];
    if (value !== null && value !== undefined && value !== "") {
      filledCount++;
    }
  }

  return {
    isComplete: filledCount === totalCount,
    filledCount,
    totalCount,
  };
}

export function checkCorporateCompleteness(
  profile: Record<string, unknown>
): { isComplete: boolean; filledCount: number; totalCount: number } {
  const totalCount = CORPORATE_REQUIRED_FIELDS.length;
  let filledCount = 0;

  for (const field of CORPORATE_REQUIRED_FIELDS) {
    const value = profile[field];
    if (value !== null && value !== undefined && value !== "") {
      filledCount++;
    }
  }

  return {
    isComplete: filledCount === totalCount,
    filledCount,
    totalCount,
  };
}

// ============================================
// Seeker filter schema
// ============================================

export const seekerFilterSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  region: z.string().optional(),
  jobType: z.string().optional(),
  visaType: z.string().optional(),
  nationality: z.string().optional(),
});

export type SeekerFilterInput = z.infer<typeof seekerFilterSchema>;
