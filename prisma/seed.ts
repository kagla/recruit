import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import bcrypt from "bcryptjs";

const adapter = new PrismaMariaDb({
  host: "localhost",
  user: "recruit",
  password: "recruit",
  database: "recruit",
  port: 3306,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // Create admin user
  const adminPin = await bcrypt.hash("000000", 10);
  const admin = await prisma.user.upsert({
    where: { phone: "01000000000" },
    update: {},
    create: {
      phone: "01000000000",
      name: "관리자",
      userType: "ADMIN",
      otpPin: adminPin,
      isActive: true,
      isVerified: true,
    },
  });
  console.log("Admin user created:", admin.phone, "(PIN: 000000)");

  // Create sample individual user
  const individualPin = await bcrypt.hash("111111", 10);
  const individual = await prisma.user.upsert({
    where: { phone: "01011111111" },
    update: {},
    create: {
      phone: "01011111111",
      name: "김구직",
      userType: "INDIVIDUAL",
      otpPin: individualPin,
      isActive: true,
      isVerified: true,
      individualProfile: {
        create: {
          nationality: "Vietnam",
          gender: "MALE",
          visaType: "E9",
          education: "고등학교 졸업",
          experience: "제조업 2년 경력",
          skills: "용접, 프레스, 조립",
          introduction: "성실하고 책임감 있는 근로자입니다.",
          desiredSalary: 2500000,
          desiredRegion: "gyeonggi",
          desiredJobType: "manufacturing",
          koreanLevel: "intermediate",
          isResumeComplete: true,
          isSeekingActive: true,
          seekingExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      },
    },
  });

  // Create credit account for individual
  await prisma.creditAccount.upsert({
    where: { userId: individual.id },
    update: {},
    create: { userId: individual.id },
  });

  console.log("Individual user created:", individual.phone, "(PIN: 111111)");

  // Create sample corporate user
  const corporatePin = await bcrypt.hash("222222", 10);
  const corporate = await prisma.user.upsert({
    where: { phone: "01022222222" },
    update: {},
    create: {
      phone: "01022222222",
      name: "이기업",
      userType: "CORPORATE",
      otpPin: corporatePin,
      isActive: true,
      isVerified: true,
      corporateProfile: {
        create: {
          companyName: "(주)한국제조",
          businessNumber: "123-45-67890",
          representativeName: "이기업",
          industry: "manufacturing",
          employeeCount: 50,
          address: "경기도 화성시 산업단지로 100",
          phone: "031-123-4567",
          email: "info@hankook.co.kr",
          description: "자동차 부품을 전문적으로 제조하는 회사입니다.",
          tier: "REGULAR",
          isProfileComplete: true,
          membershipExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        },
      },
    },
  });

  // Create credit account for corporate
  await prisma.creditAccount.upsert({
    where: { userId: corporate.id },
    update: {},
    create: { userId: corporate.id, balance: 10 },
  });

  console.log("Corporate user created:", corporate.phone, "(PIN: 222222)");

  // Create sample job postings
  const jobPostings = [
    {
      userId: corporate.id,
      title: "제조업 생산직 모집 (경기 화성)",
      description: "자동차 부품 제조 공장에서 생산직 근로자를 모집합니다. 성실하고 근면한 분을 찾습니다.",
      requirements: "- 제조업 경험 우대\n- E-9 비자 소지자\n- 한국어 기본 회화 가능자",
      benefits: "- 4대보험 가입\n- 숙소 제공\n- 식사 제공 (주 2식)\n- 상여금 지급",
      region: "gyeonggi",
      jobType: "manufacturing",
      visaTypes: "E9,H2",
      salaryMin: 2500000,
      salaryMax: 3000000,
      salaryType: "monthly",
      workingHours: "08:00~17:00",
      workingDays: "월~금",
      dormitory: true,
      meals: true,
      insurance: true,
      status: "ACTIVE" as const,
      isRecommended: true,
    },
    {
      userId: corporate.id,
      title: "건설현장 보조 인력 모집",
      description: "서울 강남 건설현장에서 보조 인력을 모집합니다.",
      requirements: "- 체력이 좋으신 분\n- E-9 또는 H-2 비자 소지자",
      benefits: "- 4대보험\n- 점심 제공",
      region: "seoul",
      jobType: "construction",
      visaTypes: "E9,H2,F4",
      salaryMin: 2800000,
      salaryMax: 3500000,
      salaryType: "monthly",
      workingHours: "07:00~16:00",
      workingDays: "월~금 (토요일 격주)",
      dormitory: false,
      meals: true,
      insurance: true,
      status: "ACTIVE" as const,
    },
    {
      userId: corporate.id,
      title: "음식점 주방 보조",
      description: "부산 해운대 한식당에서 주방 보조를 모집합니다.",
      requirements: "- 요리에 관심 있으신 분\n- 위생 관리 가능자",
      benefits: "- 식사 제공\n- 유니폼 지급",
      region: "busan",
      jobType: "restaurant",
      visaTypes: "E9,H2,F6",
      salaryMin: 2300000,
      salaryMax: 2600000,
      salaryType: "monthly",
      workingHours: "10:00~20:00",
      workingDays: "주 5일 (교대)",
      dormitory: false,
      meals: true,
      insurance: true,
      status: "ACTIVE" as const,
    },
  ];

  for (const posting of jobPostings) {
    await prisma.jobPosting.create({ data: posting });
  }
  console.log(`${jobPostings.length} job postings created`);

  // Create pricing plans
  const pricingPlans = [
    { name: "Associate", nameKo: "준회원", tier: "ASSOCIATE" as const, type: "membership", price: 0, duration: 0, sortOrder: 1 },
    { name: "Regular", nameKo: "정회원", tier: "REGULAR" as const, type: "membership", price: 100000, duration: 365, sortOrder: 2 },
    { name: "Silver", nameKo: "실버회원", tier: "SILVER" as const, type: "membership", price: 200000, duration: 365, sortOrder: 3 },
    { name: "Gold", nameKo: "골드회원", tier: "GOLD" as const, type: "membership", price: 300000, duration: 365, sortOrder: 4 },
    { name: "Job Seeking 30 days", nameKo: "구직등록 30일", type: "coupon", price: 10000, duration: 30, sortOrder: 1 },
    { name: "Job Seeking 60 days", nameKo: "구직등록 60일", type: "coupon", price: 18000, duration: 60, sortOrder: 2 },
    { name: "Job Posting 30 days", nameKo: "구인등록 30일", type: "coupon", price: 30000, duration: 30, sortOrder: 3 },
    { name: "Job Posting 60 days", nameKo: "구인등록 60일", type: "coupon", price: 50000, duration: 60, sortOrder: 4 },
    { name: "10 Credits (Member)", nameKo: "10회 이용권 (멤버십)", type: "credit_membership", price: 10000, credits: 10, sortOrder: 1 },
    { name: "20 Credits (Member)", nameKo: "20회 이용권 (멤버십)", type: "credit_membership", price: 18000, credits: 20, sortOrder: 2 },
    { name: "30 Credits (Member)", nameKo: "30회 이용권 (멤버십)", type: "credit_membership", price: 25000, credits: 30, sortOrder: 3 },
    { name: "10 Credits (General)", nameKo: "10회 이용권 (일반)", type: "credit_general", price: 15000, credits: 10, sortOrder: 4 },
    { name: "20 Credits (General)", nameKo: "20회 이용권 (일반)", type: "credit_general", price: 28000, credits: 20, sortOrder: 5 },
    { name: "30 Credits (General)", nameKo: "30회 이용권 (일반)", type: "credit_general", price: 40000, credits: 30, sortOrder: 6 },
  ];

  for (const plan of pricingPlans) {
    await prisma.pricingPlan.create({ data: plan });
  }
  console.log(`${pricingPlans.length} pricing plans created`);

  console.log("\nSeed completed!");
  console.log("\nTest accounts:");
  console.log("  Admin:      01000000000 / PIN: 000000");
  console.log("  Individual: 01011111111 / PIN: 111111");
  console.log("  Corporate:  01022222222 / PIN: 222222");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
