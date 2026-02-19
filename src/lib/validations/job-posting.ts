import { z } from "zod";
import { REGIONS, JOB_TYPES, VISA_TYPES, SALARY_TYPES } from "@/lib/constants";

export const jobPostingCreateSchema = z.object({
  title: z
    .string()
    .min(1, "제목을 입력하세요")
    .max(200, "제목은 200자 이내로 입력하세요"),
  description: z.string().min(1, "상세 설명을 입력하세요"),
  requirements: z.string().optional(),
  benefits: z.string().optional(),
  region: z.enum(REGIONS as unknown as [string, ...string[]], {
    message: "지역을 선택하세요",
  }),
  detailAddress: z.string().max(500).optional(),
  jobType: z.enum(JOB_TYPES as unknown as [string, ...string[]], {
    message: "업종을 선택하세요",
  }),
  jobCategory: z.string().max(100).optional(),
  visaTypes: z
    .array(z.enum(VISA_TYPES as unknown as [string, ...string[]]))
    .min(1, "비자 종류를 하나 이상 선택하세요"),
  salaryMin: z.number().int().positive().optional(),
  salaryMax: z.number().int().positive().optional(),
  salaryType: z
    .enum(SALARY_TYPES as unknown as [string, ...string[]])
    .optional(),
  workingHours: z.string().max(100).optional(),
  workingDays: z.string().max(100).optional(),
  dormitory: z.boolean().default(false),
  meals: z.boolean().default(false),
  insurance: z.boolean().default(false),
  status: z.enum(["DRAFT", "ACTIVE"]).default("ACTIVE"),
  expiresAt: z.string().datetime().optional(),
});

export const jobPostingUpdateSchema = jobPostingCreateSchema.partial();

export const jobPostingFilterSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  region: z.string().optional(),
  jobType: z.string().optional(),
  visaType: z.string().optional(),
  search: z.string().optional(),
});

export const applicationCreateSchema = z.object({
  coverLetter: z.string().max(2000).optional(),
});

export type JobPostingCreateInput = z.infer<typeof jobPostingCreateSchema>;
export type JobPostingUpdateInput = z.infer<typeof jobPostingUpdateSchema>;
export type JobPostingFilterInput = z.infer<typeof jobPostingFilterSchema>;
export type ApplicationCreateInput = z.infer<typeof applicationCreateSchema>;
