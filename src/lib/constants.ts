export const REGIONS = [
  "seoul",
  "busan",
  "daegu",
  "incheon",
  "gwangju",
  "daejeon",
  "ulsan",
  "sejong",
  "gyeonggi",
  "gangwon",
  "chungbukN",
  "chungnamS",
  "jeonbukN",
  "jeonnamS",
  "gyeongbukN",
  "gyeongnamS",
  "jeju",
] as const;

export const JOB_TYPES = [
  "manufacturing",
  "construction",
  "agriculture",
  "fishing",
  "service",
  "restaurant",
  "accommodation",
  "logistics",
  "it",
  "other",
] as const;

export const VISA_TYPES = [
  "E9",
  "E7",
  "H2",
  "F2",
  "F4",
  "F5",
  "F6",
  "D10",
  "OTHER",
] as const;

export const KOREAN_LEVELS = [
  "beginner",
  "elementary",
  "intermediate",
  "advanced",
  "fluent",
] as const;

export const SALARY_TYPES = ["monthly", "hourly", "yearly"] as const;

// 요금제 기본 금액 (관리자 페이지에서 수정 가능)
export const PRICING = {
  membership: {
    ASSOCIATE: 0,
    REGULAR: 100000,
    SILVER: 200000,
    GOLD: 300000,
  },
  coupon: {
    JOB_SEEKING_30: 10000,
    JOB_SEEKING_60: 18000,
    JOB_POSTING_30: 30000,
    JOB_POSTING_60: 50000,
  },
  credit: {
    membership: { 10: 10000, 20: 18000, 30: 25000 },
    general: { 10: 15000, 20: 28000, 30: 40000 },
  },
  // 멤버십별 무료 이력서 열람 횟수
  freeResumeViews: {
    ASSOCIATE: 0,
    REGULAR: 10,
    SILVER: 20,
    GOLD: 50,
  },
} as const;

export const SMS_CODE_EXPIRY_MINUTES = 3;
export const SMS_MAX_ATTEMPTS = 5;
export const SESSION_EXPIRY_DAYS = 7;
export const ITEMS_PER_PAGE = 12;
