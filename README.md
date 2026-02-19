# RECRUIT - 외국인 채용 전문 구인구직 플랫폼

외국인 근로자와 기업을 연결하는 전문 채용 플랫폼입니다.

**URL:** https://recruit.gnuboard.net

---

## 기술 스택

| 분류 | 기술 |
|------|------|
| 프레임워크 | Next.js 16 (App Router) |
| 언어 | TypeScript |
| 스타일링 | Tailwind CSS 4 + shadcn/ui |
| DB | MySQL (MariaDB) + Prisma 7 ORM |
| 인증 | JWT 세션 (jose) + bcrypt OTP PIN |
| 결제 | 토스페이먼츠 (TossPayments SDK) |
| 다국어 | next-intl (한국어/영어) |
| 다크모드 | next-themes |
| 유효성 검사 | Zod 4 + react-hook-form |
| 프로세스 관리 | PM2 (fork mode) |
| 웹서버 | Apache2 리버스 프록시 + Let's Encrypt SSL |

---

## 주요 기능

### 회원 시스템
- **개인회원 (구직자)**: 이력서 등록, 구인공고 지원, 북마크
- **기업회원 (구인자)**: 구인공고 등록, 지원자 관리, 이력서 열람
- **관리자**: 회원/공고/결제/콘텐츠 관리
- 휴대폰 SMS 인증 + OTP PIN 기반 로그인

### 기업회원 등급제
| 등급 | 설명 |
|------|------|
| 준회원 (ASSOCIATE) | 무료, 기본 기능 |
| 정회원 (REGULAR) | 연 100,000원, 확장 기능 |
| 실버 (SILVER) | 연 200,000원, 우선 노출 |
| 골드 (GOLD) | 연 300,000원, 프리미엄 기능 |

### 크레딧/쿠폰 시스템
- **크레딧**: 구직자 이력서 열람 시 소진 (멤버십/일반 가격 차등)
- **구인쿠폰**: 30일/60일 단위 구인공고 등록
- **구직쿠폰**: 30일/60일 단위 구직 등록

### 결제 시스템
- 토스페이먼츠 연동 (테스트 키 / 실키 전환 가능)
- 멤버십 결제, 쿠폰 구매, 크레딧 패키지 구매

### 다국어 지원
- 한국어 (기본) / 영어
- URL 기반 로케일: `/ko/jobs`, `/en/jobs`

---

## 프로젝트 구조

```
recruit/
├── prisma/
│   ├── schema.prisma          # DB 스키마 (20 모델, 10 Enum)
│   └── seed.ts                # 초기 데이터 시드
├── middleware.ts               # 인증 + 다국어 미들웨어
├── ecosystem.config.js         # PM2 설정
├── src/
│   ├── i18n/                   # next-intl 설정
│   │   ├── routing.ts
│   │   ├── request.ts
│   │   └── navigation.ts
│   ├── messages/
│   │   ├── ko.json             # 한국어 번역
│   │   └── en.json             # 영어 번역
│   ├── lib/
│   │   ├── prisma.ts           # Prisma 클라이언트 싱글턴
│   │   ├── session.ts          # JWT 세션 관리
│   │   ├── auth.ts             # 인증 유틸
│   │   ├── sms.ts              # SMS 발송 (콘솔 로그 / CoolSMS)
│   │   ├── payment.ts          # 결제 유틸
│   │   ├── credit.ts           # 크레딧 유틸
│   │   ├── upload.ts           # 파일 업로드
│   │   ├── utils.ts            # 공통 유틸
│   │   ├── constants.ts        # 상수
│   │   └── validations/        # Zod 스키마
│   ├── hooks/                  # 커스텀 훅
│   ├── components/
│   │   ├── ui/                 # shadcn/ui 컴포넌트 (~25개)
│   │   ├── layout/             # header, footer
│   │   └── shared/             # theme-toggle, language-toggle
│   └── app/
│       ├── page.tsx            # 루트 → /ko 리다이렉트
│       ├── [locale]/
│       │   ├── (auth)/         # 로그인, 회원가입
│       │   ├── (main)/         # 공개 페이지
│       │   ├── (protected)/    # 인증 필요 페이지
│       │   └── (admin)/        # 관리자 페이지
│       └── api/                # API 라우트 (~40개)
```

---

## 페이지 라우트

### 공개 페이지
| 경로 | 설명 |
|------|------|
| `/` | 홈 (랜딩 페이지) |
| `/jobs` | 구인공고 목록 |
| `/jobs/[id]` | 구인공고 상세 |
| `/seekers` | 구직자 목록 |
| `/seekers/[id]` | 구직자 상세 (크레딧 필요) |
| `/pricing` | 요금 안내 |
| `/visa-info` | 비자 정보 목록 |
| `/visa-info/[slug]` | 비자 상세 가이드 |

### 인증 페이지
| 경로 | 설명 |
|------|------|
| `/login` | 로그인 |
| `/signup` | 회원가입 |
| `/signup/verify` | SMS 인증 |
| `/signup/pin-setup` | PIN 설정 |
| `/signup/corporate-tier` | 기업 등급 선택 |

### 마이페이지 (로그인 필요)
| 경로 | 설명 |
|------|------|
| `/mypage` | 대시보드 |
| `/mypage/profile` | 프로필 수정 |
| `/mypage/applications` | 지원 내역 |
| `/mypage/bookmarks` | 스크랩 목록 |
| `/mypage/postings` | 공고 관리 (기업) |
| `/mypage/postings/new` | 공고 등록 |
| `/mypage/postings/[id]` | 공고 수정 |
| `/mypage/postings/[id]/applicants` | 지원자 관리 |
| `/mypage/credits` | 크레딧 관리 |
| `/mypage/coupons` | 쿠폰 관리 |
| `/mypage/payments` | 결제 내역 |
| `/mypage/notifications` | 알림 |

### 결제 페이지
| 경로 | 설명 |
|------|------|
| `/payment/checkout` | 결제 진행 |
| `/payment/success` | 결제 성공 |
| `/payment/fail` | 결제 실패 |

### 관리자 페이지
| 경로 | 설명 |
|------|------|
| `/admin` | 대시보드 (통계) |
| `/admin/users` | 회원 관리 |
| `/admin/users/[id]` | 회원 상세 |
| `/admin/postings` | 공고 관리 |
| `/admin/postings/[id]` | 공고 상세 |
| `/admin/payments` | 결제 관리 |
| `/admin/content/visa-info` | 비자 정보 관리 |
| `/admin/content/pricing` | 요금제 관리 |
| `/admin/reports` | 통계/리포트 |
| `/admin/settings` | 사이트 설정 |

---

## API 라우트

### 인증 (`/api/auth/`)
- `POST /api/auth/send-sms` - SMS 인증코드 발송
- `POST /api/auth/verify-sms` - SMS 코드 확인
- `POST /api/auth/check-phone` - 전화번호 중복 확인
- `POST /api/auth/signup` - 회원가입
- `POST /api/auth/login` - 로그인
- `POST /api/auth/setup-pin` - PIN 설정
- `POST /api/auth/logout` - 로그아웃
- `GET /api/auth/session` - 세션 확인

### 구인 (`/api/jobs/`)
- `GET /api/jobs` - 공고 목록 (검색/필터)
- `POST /api/jobs` - 공고 등록
- `GET /api/jobs/[id]` - 공고 상세
- `PATCH /api/jobs/[id]` - 공고 수정
- `DELETE /api/jobs/[id]` - 공고 삭제
- `POST /api/jobs/[id]/apply` - 지원
- `POST /api/jobs/[id]/bookmark` - 북마크 토글
- `GET /api/jobs/recommended` - 추천 공고

### 공고 관리 (`/api/postings/`)
- `POST /api/postings` - 공고 생성
- `GET /api/postings/my` - 내 공고 목록
- `GET /api/postings/[id]` - 공고 상세
- `PATCH /api/postings/[id]` - 공고 수정
- `DELETE /api/postings/[id]` - 공고 삭제

### 프로필 (`/api/profiles/`)
- `GET/POST /api/profiles/individual` - 개인 프로필
- `GET/POST /api/profiles/corporate` - 기업 프로필

### 구직자 (`/api/seekers/`)
- `GET /api/seekers` - 구직자 목록
- `GET /api/seekers/[id]` - 구직자 상세 (크레딧 소진)

### 지원 (`/api/applications/`)
- `GET /api/applications` - 지원 내역
- `PATCH /api/applications/[id]` - 지원 상태 변경

### 북마크 (`/api/bookmarks/`)
- `GET /api/bookmarks` - 북마크 목록
- `DELETE /api/bookmarks/[id]` - 북마크 삭제

### 크레딧 (`/api/credits/`)
- `GET /api/credits` - 잔액 조회
- `POST /api/credits/purchase` - 크레딧 구매
- `POST /api/credits/use` - 크레딧 사용

### 쿠폰 (`/api/coupons/`)
- `GET /api/coupons` - 쿠폰 목록
- `POST /api/coupons/purchase` - 쿠폰 구매

### 결제 (`/api/payments/`)
- `GET/POST /api/payments` - 결제 내역/생성
- `POST /api/payments/confirm` - 토스 결제 확인

### 알림 (`/api/notifications/`)
- `GET /api/notifications` - 알림 목록
- `PATCH /api/notifications/[id]` - 읽음 처리
- `POST /api/notifications/read-all` - 전체 읽음

### 기타
- `POST /api/upload` - 파일 업로드
- `GET/PATCH /api/admin/users/[id]` - 관리자 회원 관리

---

## DB 스키마

### 모델 (20개)
| 모델 | 설명 |
|------|------|
| User | 사용자 (전화번호, PIN, 타입) |
| Session | JWT 세션 |
| SmsVerification | SMS 인증 기록 |
| IndividualProfile | 개인(구직) 프로필 |
| ProfileAttachment | 프로필 첨부파일 |
| CorporateProfile | 기업 프로필 |
| BusinessDocument | 사업자 서류 |
| JobPosting | 구인공고 |
| Application | 지원 |
| Bookmark | 북마크/스크랩 |
| ResumeView | 이력서 열람 기록 |
| Payment | 결제 |
| CreditAccount | 크레딧 계정 |
| CreditTransaction | 크레딧 거래 내역 |
| Coupon | 쿠폰 |
| Notification | 알림 |
| SiteConfig | 사이트 설정 |
| VisaInfoPage | 비자 정보 페이지 |
| PricingPlan | 요금제 |
| AuditLog | 감사 로그 |

### Enum
`UserType` `CorporateTier` `Gender` `VisaType` `JobPostingStatus` `ApplicationStatus` `PaymentStatus` `PaymentType` `CouponType` `CouponStatus`

---

## 설치 및 실행

### 사전 요구사항
- Node.js 18+
- MySQL / MariaDB
- PM2 (프로덕션)
- Apache2 (리버스 프록시)

### 설치

```bash
# 의존성 설치
npm install

# 환경변수 설정
cp .env.example .env
# .env 파일 편집
```

### 환경변수 (.env)

```env
DATABASE_URL="mysql://recruit:recruit@localhost:3306/recruit"
SESSION_SECRET="your-secret-key"
NEXT_PUBLIC_APP_URL="https://recruit.gnuboard.net"
NEXT_PUBLIC_TOSS_CLIENT_KEY="test_ck_..."
TOSS_SECRET_KEY="test_sk_..."
UPLOAD_DIR="./uploads"
MAX_FILE_SIZE="5242880"
SMS_PROVIDER="console"
```

### DB 마이그레이션 및 시드

```bash
npx prisma migrate dev
npm run seed
```

### 개발 모드

```bash
npm run dev
# http://localhost:3000/ko
```

### 프로덕션 빌드 및 배포

```bash
# 빌드
npm run build

# PM2로 실행 (포트 3100)
pm2 start ecosystem.config.js
pm2 save
```

---

## 서버 배포 구성

### PM2 (ecosystem.config.js)
- **포트**: 3100
- **모드**: fork
- **메모리 제한**: 512M
- **자동 재시작**: 활성화

### Apache2 리버스 프록시
```
recruit.gnuboard.net → localhost:3100
```
- HTTP → HTTPS 자동 리다이렉트
- WebSocket 프록시 지원

### SSL/HTTPS
- Let's Encrypt (Certbot)
- 자동 갱신 설정됨

---

## 관리자 계정

시드 데이터로 생성되는 관리자 계정:
- **전화번호**: `01000000000`
- **PIN**: `000000`

---

## 라이선스

Private
