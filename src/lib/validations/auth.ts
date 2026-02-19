import { z } from "zod";

export const sendSmsSchema = z.object({
  phone: z
    .string()
    .regex(/^01[0-9]{8,9}$/, "올바른 휴대폰 번호를 입력하세요"),
});

export const verifySmsSchema = z.object({
  phone: z.string(),
  code: z.string().length(6, "6자리 인증번호를 입력하세요"),
});

export const signupSchema = z.object({
  phone: z.string().regex(/^01[0-9]{8,9}$/),
  name: z.string().min(1, "이름을 입력하세요").max(100),
  userType: z.enum(["INDIVIDUAL", "CORPORATE"]),
  code: z.string().length(6),
});

export const loginSchema = z.object({
  phone: z.string().regex(/^01[0-9]{8,9}$/),
  pin: z.string().length(6).optional(),
  code: z.string().length(6).optional(),
});

export const setupPinSchema = z.object({
  pin: z.string().length(6, "6자리 비밀번호를 입력하세요"),
});
