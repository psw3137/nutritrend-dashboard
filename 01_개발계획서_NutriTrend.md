# 식품영양정보 통합 플랫폼 — 개발계획서
**프로젝트명:** NutriTrend Dashboard  
**작성일:** 2026-02-27 | **버전:** v1.0 | **작성자:** 박선우

---

## 1. 프로젝트 개요

### 1.1 소개
공공 식품영양성분 DB API, 뉴스 크롤링 에이전트, 이메일 발송 자동화를 결합한 통합 식품영양정보 웹 플랫폼.  
Claude Code CLI 기반 바이브코딩 환경에서 개발한다.

### 1.2 목표
- 식품의약품안전처 식품영양성분DB Open API 연동 및 다중 조건 검색 기능 구현
- 영양성분 데이터 시각화 대시보드 제공 (차트/그래프 포함)
- 일 단위 식품 관련 뉴스 크롤링 및 트렌드 분석
- AI 에이전트 기반 뉴스 검색 및 사용자 지정 이메일 자동 발송

### 1.3 프로젝트 범위

| 구분 | 내용 |
|------|------|
| 개발 유형 | 신규 웹 애플리케이션 개발 |
| 개발 기간 | 약 4주 (스프린트 2회) |
| 개발 환경 | Claude Code CLI / VS Code / Git |
| 배포 환경 | 로컬 개발 → Vercel / Railway (선택) |
| 외부 API | 식품의약품안전처 Open API, 뉴스 크롤링, Anthropic Claude API |

---

## 2. 기술 스택 및 환경 추천

> Claude Code는 Next.js + TypeScript + Tailwind 조합에 가장 강하다.  
> 이 스택이 바이브코딩 생산성 최대화에 최적.

### 2.1 프론트엔드

| 기술 | 선택 | 선정 이유 |
|------|------|-----------|
| 프레임워크 | **Next.js 14** (App Router) | SSR/SSG, API Route로 백엔드 통합, Vercel 배포 최적화 |
| 언어 | **TypeScript** | 타입 안전성, Claude Code 코드 생성 정확도 향상 |
| 스타일링 | **Tailwind CSS + shadcn/ui** | 빠른 UI 구성, Claude Code가 Tailwind에 특히 강함 |
| 차트 | **Recharts** | 영양성분 레이더차트, 막대그래프 시각화 |
| 상태관리 | **Zustand + React Query** | 경량 상태관리, API 캐싱 처리 |

### 2.2 백엔드

| 기술 | 선택 | 선정 이유 |
|------|------|-----------|
| API 서버 | **Next.js API Routes** | 프론트와 통합, 별도 서버 불필요 |
| 크롤링 | **Python + BeautifulSoup4 / Playwright** | 뉴스 크롤링 자동화, 스케줄러 연동 |
| 스케줄러 | **node-cron / APScheduler (Python)** | 일 단위 크롤링 자동 실행 |
| 이메일 | **Nodemailer (개발) / SendGrid API (운영)** | SMTP 또는 API 방식 이메일 발송 |
| AI 에이전트 | **Anthropic Claude API** (claude-sonnet-4) | 뉴스 요약 및 분석 에이전트 |
| DB (선택) | **SQLite / Supabase** | 크롤링 캐싱, 이메일 주소 저장 |

### 2.3 개발 도구
- **Claude Code** : AI 기반 터미널 코딩 도우미, 주 개발 도구
- **VS Code** : 에디터, Claude Code와 병행 사용
- **Git + GitHub** : 버전 관리
- **Postman / Thunder Client** : Open API 테스트
- **.env.local** : API 키 및 환경변수 관리

### 2.4 권장 프로젝트 구조

```
nutritrend/
├── app/                    # Next.js App Router
│   ├── (dashboard)/
│   │   ├── search/        # 식품 검색 페이지
│   │   ├── nutrition/     # 영양성분 대시보드
│   │   └── trends/        # 트렌드 뉴스 페이지
│   └── api/
│       ├── food/          # 식품 API 프록시
│       ├── crawl/         # 크롤링 트리거
│       └── email/         # 이메일 발송
├── components/            # 재사용 UI 컴포넌트
├── lib/                   # 유틸, API 클라이언트
├── crawler/               # Python 크롤러 모듈
│   ├── news_crawler.py
│   └── scheduler.py
├── .env.local
└── package.json
```

---

## 3. 개발 일정 (4주 스프린트)

| 기간 | 스프린트 | 주요 작업 | 산출물 |
|------|----------|-----------|--------|
| 1주차 | Sprint 1-A | 프로젝트 초기화, API 키 발급, Next.js 세팅, Open API 연동 테스트, 검색 UI 초안 | 검색 기능 초안 |
| 2주차 | Sprint 1-B | 다중 필터 검색 완성, 영양성분 파싱, 차트 컴포넌트 개발, 반응형 레이아웃 | 검색 + 대시보드 MVP |
| 3주차 | Sprint 2-A | Python 뉴스 크롤러 개발, Claude API 에이전트 연동, 이메일 발송 기능, 스케줄러 설정 | 트렌드 + 메일 기능 |
| 4주차 | Sprint 2-B | 전체 기능 통합 테스트, UI/UX 개선, 에러 처리, 배포 준비, 문서화 | 최종 배포본 |

---

## 4. 리스크 및 대응 방안

| 리스크 | 설명 | 가능성 | 대응 방안 |
|--------|------|--------|-----------|
| Open API 제한 | 일일 요청 한도, 응답 지연 | 보통 | 응답 캐싱, 재시도 로직 |
| 뉴스 사이트 차단 | IP ban, 구조 변경 | 높음 | User-Agent 설정, 복수 소스 활용 |
| 이메일 스팸 처리 | 발송 메일 스팸 분류 | 낮음 | SendGrid 사용, SPF/DKIM 설정 |
| Claude API 비용 | 호출 과다로 예상 외 비용 | 낮음 | 배치 처리, 응답 캐싱 |
