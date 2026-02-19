import { z } from "zod";

export const createPaymentSchema = z.object({
  paymentType: z.enum(["MEMBERSHIP", "COUPON_POSTING", "COUPON_SEEKING", "CREDIT_PURCHASE"]),
  amount: z.number().int().positive("금액은 0보다 커야 합니다"),
  description: z.string().max(255).optional(),
  metadata: z
    .object({
      tier: z.enum(["ASSOCIATE", "REGULAR", "SILVER", "GOLD"]).optional(),
      couponType: z.enum(["JOB_POSTING_30", "JOB_POSTING_60", "JOB_SEEKING_30", "JOB_SEEKING_60"]).optional(),
      creditAmount: z.number().int().positive().optional(),
    })
    .optional(),
});

export const confirmPaymentSchema = z.object({
  paymentKey: z.string().min(1, "paymentKey는 필수입니다"),
  orderId: z.string().min(1, "orderId는 필수입니다"),
  amount: z.number().int().positive("금액은 0보다 커야 합니다"),
});

export const purchaseCreditSchema = z.object({
  creditAmount: z.enum(["10", "20", "30"]),
  isMembership: z.boolean().default(false),
});

export const purchaseCouponSchema = z.object({
  couponType: z.enum(["JOB_POSTING_30", "JOB_POSTING_60", "JOB_SEEKING_30", "JOB_SEEKING_60"]),
});

export const useCreditSchema = z.object({
  profileId: z.number().int().positive("프로필 ID는 필수입니다"),
});

export const updateApplicationSchema = z.object({
  status: z.enum(["REVIEWED", "ACCEPTED", "REJECTED", "INTERVIEW"]),
  interviewDate: z.string().datetime().optional(),
  interviewNote: z.string().max(1000).optional(),
  rejectReason: z.string().max(1000).optional(),
});

export const createJobPostingSchema = z.object({
  title: z.string().min(1, "제목을 입력하세요").max(200),
  description: z.string().min(1, "상세 설명을 입력하세요"),
  requirements: z.string().optional(),
  benefits: z.string().optional(),
  region: z.string().min(1, "지역을 선택하세요"),
  detailAddress: z.string().max(500).optional(),
  jobType: z.string().min(1, "업종을 선택하세요"),
  jobCategory: z.string().max(100).optional(),
  visaTypes: z.string().min(1, "비자 종류를 선택하세요"),
  salaryMin: z.number().int().optional(),
  salaryMax: z.number().int().optional(),
  salaryType: z.enum(["monthly", "hourly", "yearly"]).optional(),
  workingHours: z.string().max(100).optional(),
  workingDays: z.string().max(100).optional(),
  dormitory: z.boolean().default(false),
  meals: z.boolean().default(false),
  insurance: z.boolean().default(false),
  status: z.enum(["DRAFT", "ACTIVE"]).default("DRAFT"),
  expiresAt: z.string().datetime().optional(),
});
