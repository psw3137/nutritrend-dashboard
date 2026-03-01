# NutriTrend Dashboard 🍎

**식품 영양성분 대시보드 + AI 트렌드 분석**

Claude Code와의 바이브코딩으로 개발한 식품 영양정보 대시보드입니다.
식품의약품안전처 API를 활용한 영양성분 검색 및 Claude AI 기반 트렌드 분석 기능을 제공합니다.

---

## 📋 프로젝트 소개

### 주요 기능

1. **식품 영양성분 검색** 🔍
   - 27만개 이상의 식품 데이터베이스
   - 다중 조건 검색 (식품명, 영양성분 범위)
   - 실시간 필터링 및 정렬

2. **영양성분 대시보드** 📊
   - 6대 영양소 레이더 차트
   - 1일 권장섭취량 대비 비율
   - 최대 3개 식품 영양성분 비교

3. **AI 트렌드 뉴스 분석** 🤖
   - Python 크롤러로 뉴스 수집
   - Claude AI 기반 요약 및 트렌드 분석
   - 매일 오전 7시 자동 업데이트

4. **이메일 구독 서비스** 📧
   - 주간 트렌드 리포트 발송
   - Gmail SMTP / SendGrid 지원

---

## 🛠️ 기술 스택

### Frontend
- **Next.js 16.1.6** (App Router)
- **TypeScript 5**
- **Tailwind CSS 4**
- **shadcn/ui** - UI 컴포넌트 라이브러리
- **Recharts** - 데이터 시각화

### State Management & API
- **Zustand** - 전역 상태 관리
- **TanStack Query** - 서버 상태 관리 및 캐싱
- **Axios** - HTTP 클라이언트

### Backend & Crawler
- **Python 3.14** - 뉴스 크롤러
- **BeautifulSoup4** - HTML 파싱
- **Anthropic Claude API** - AI 요약 및 분석
- **Schedule** - 작업 스케줄링

### APIs
- **식품의약품안전처 식품영양성분 DB API**
- **Anthropic Claude API**

---

## 🚀 시작하기

### 필수 요구사항

- Node.js 20.x 이상
- pnpm 9.x 이상
- Python 3.11 이상

### 설치

```bash
# 1. 저장소 클론
git clone <repository-url>
cd nutritrend-dashboard

# 2. 의존성 설치 (Node.js)
pnpm install

# 3. Python 가상환경 생성 및 활성화
python -m venv venv

# Windows
venv\Scripts\activate

# Mac/Linux
source venv/bin/activate

# 4. Python 의존성 설치
pip install beautifulsoup4 requests python-dotenv anthropic schedule
```

### 환경변수 설정

`.env.local` 파일을 생성하고 다음 내용을 입력하세요:

```env
# 식품의약품안전처 API
FOOD_SAFETY_API_KEY=your_api_key_here
FOOD_SAFETY_API_URL=https://apis.data.go.kr/1471000/FoodNtrCpntDbInfo02/getFoodNtrCpntDbInq02

# Anthropic Claude API
ANTHROPIC_API_KEY=your_claude_api_key_here
ANTHROPIC_MODEL=claude-sonnet-4-20250514

# 이메일 설정 (개발용)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password

# 앱 설정
NEXT_PUBLIC_APP_URL=http://localhost:3000
CRON_SCHEDULE=0 7 * * *
```

### API 키 발급

1. **식품의약품안전처 API**
   - [공공데이터포털](https://www.data.go.kr/data/15127578/openapi.do)에서 신청
   - 승인까지 1~2일 소요

2. **Anthropic Claude API**
   - [Anthropic Console](https://console.anthropic.com/)에서 발급
   - 신용카드 등록 필요 (무료 티어 제공)

### 개발 서버 실행

```bash
pnpm dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속

---

## 📂 프로젝트 구조

```
nutritrend-dashboard/
├── app/                         # Next.js App Router
│   ├── (dashboard)/            # 대시보드 라우트 그룹
│   │   ├── search/            # 식품 검색 페이지
│   │   ├── nutrition/         # 영양성분 대시보드
│   │   └── trends/            # 트렌드 뉴스 페이지
│   ├── api/                   # API Routes
│   │   ├── food/             # 식품 검색 API
│   │   ├── crawl/            # 크롤링 API
│   │   └── email/            # 이메일 API
│   └── globals.css
├── components/                 # React 컴포넌트
│   ├── ui/                    # shadcn/ui 컴포넌트
│   ├── search/               # 검색 관련 컴포넌트
│   ├── nutrition/            # 영양 관련 컴포넌트
│   └── trends/               # 트렌드 관련 컴포넌트
├── lib/                       # 유틸리티 및 설정
│   ├── api/
│   │   └── food-api.ts       # 식품 API 클라이언트
│   ├── utils/
│   │   └── food-converter.ts # 데이터 변환 유틸리티
│   └── constants/
│       └── nutrition.ts      # 영양 상수
├── types/                     # TypeScript 타입 정의
│   ├── food.ts               # 식품 타입
│   └── nutrition.ts          # 영양성분 타입
├── crawler/                   # Python 크롤러
│   └── parsers/              # 뉴스 파서
├── docs/                      # 문서 및 참고자료
│   ├── amt_num_mapping.json  # API 필드 매핑
│   └── 출력메세지_식품영양성분DB정보.xlsx
├── venv/                      # Python 가상환경
├── .env.local                 # 환경변수 (Git 제외)
└── DEVELOPMENT_LOG.md         # 개발 과정 기록
```

---

## 📖 주요 문서

- **[DEVELOPMENT_LOG.md](./DEVELOPMENT_LOG.md)** - Claude Code와의 바이브코딩 과정 상세 기록
- **[01_개발계획서_NutriTrend.md](./01_개발계획서_NutriTrend.md)** - 프로젝트 기획서
- **[02_요구사항분석서_NutriTrend.md](./02_요구사항분석서_NutriTrend.md)** - 요구사항 명세
- **[03_개발환경구성_및_순서.md](./03_개발환경구성_및_순서.md)** - 개발 가이드

---

## 🎯 개발 진행 상황

### ✅ 완료
- [x] 프로젝트 초기 설정 (Next.js + TypeScript + Tailwind)
- [x] shadcn/ui 설치 및 설정
- [x] Python 크롤러 환경 구성
- [x] 타입 정의 (Raw API 응답 + 사용자 친화적 타입)
- [x] 식품 API 클라이언트 구현
- [x] 데이터 변환 유틸리티
- [x] 영양성분 상수 정의
- [x] API 연동 테스트 완료

### 🚧 진행 중
- [ ] 식품 검색 UI
- [ ] 영양성분 대시보드 UI
- [ ] 차트 컴포넌트
- [ ] 뉴스 크롤러
- [ ] Claude AI 연동
- [ ] 이메일 발송 기능

---

## 🤖 바이브코딩 프로세스

이 프로젝트는 **Claude Code와의 실시간 페어 프로그래밍**으로 개발되고 있습니다.

### 개발 철학
1. **추측하지 않고 검증** - API 호출 후 실제 응답 구조 파악
2. **단계별 테스트** - 각 기능 완성 후 즉시 검증
3. **타입 안정성** - TypeScript로 런타임 오류 방지
4. **문서화 우선** - 개발 과정 자체를 기록

자세한 과정은 [DEVELOPMENT_LOG.md](./DEVELOPMENT_LOG.md)를 참고하세요.

---

## 📊 데이터 소스

- **식품 데이터:** 식품의약품안전처 식품영양성분 DB (270,199개 식품)
- **뉴스 데이터:** 네이버, 다음 등 주요 포털
- **AI 분석:** Anthropic Claude Sonnet 4.5

---

## 🔗 링크

- [식품의약품안전처 API](https://www.data.go.kr/data/15127578/openapi.do)
- [Anthropic Claude](https://www.anthropic.com/)
- [Next.js 문서](https://nextjs.org/docs)
- [shadcn/ui](https://ui.shadcn.com/)

---

## 📄 라이선스

MIT License

---

**개발:** Claude Code + User
**마지막 업데이트:** 2026-03-01
