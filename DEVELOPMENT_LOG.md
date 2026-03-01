# NutriTrend Dashboard - 개발 로그 (Vibe Coding with Claude Code)

**프로젝트:** NutriTrend Dashboard - 식품 영양성분 대시보드
**개발 방식:** Claude Code와의 바이브코딩 (Pair Programming with AI)
**시작일:** 2026-02-27
**개발자:** Claude Code + User

---

## 📋 개발 철학

이 프로젝트는 단순히 완성품을 만드는 것이 아닌, **Claude Code와의 바이브코딩 과정 자체**를 중요하게 여깁니다.
- AI와 협업하며 실시간으로 문제를 해결하는 과정
- 추측이 아닌 **실제 데이터 기반 개발** (API 명세 확인, 실제 응답 구조 파악)
- 단계별 검증 및 테스트

---

## 🎯 Session 1: 프로젝트 초기 설정 (2026-02-27)

### 1.1 환경 구성

**목표:** Next.js + TypeScript + Tailwind CSS 개발 환경 구축

#### 진행 과정
1. **Create Next.js App**
   ```bash
   npx create-next-app@latest nutritrend-dashboard --typescript --tailwind --app --use-pnpm
   ```
   - TypeScript ✅
   - ESLint ✅
   - Tailwind CSS ✅
   - App Router ✅
   - pnpm 사용 ✅

2. **shadcn/ui 설치**
   ```bash
   pnpm dlx shadcn@latest init
   ```
   - 색상 테마: Neutral
   - `components.json` 생성
   - `lib/utils.ts` 생성

3. **핵심 의존성 설치**
   ```bash
   pnpm add recharts zustand @tanstack/react-query axios clsx tailwind-merge date-fns nodemailer node-cron
   pnpm add -D @types/nodemailer @types/node-cron
   ```

4. **Python 크롤러 환경**
   ```bash
   python -m venv venv
   venv\Scripts\activate
   pip install beautifulsoup4 requests python-dotenv anthropic schedule openpyxl pandas
   ```
   - 주의: Python 3.14.3에서 APScheduler 빌드 실패 → `schedule` 라이브러리로 대체
   - Playwright도 greenlet 의존성 문제로 제외

5. **폴더 구조 생성**
   ```
   app/(dashboard)/{search,nutrition,trends}/
   app/api/{food,crawl,email}/
   components/{search,nutrition,trends}/
   lib/{api,utils,constants}/
   crawler/parsers/
   types/
   ```

6. **환경변수 설정**
   - `.env.local` - 실제 API 키 포함
   - `.env.example` - 템플릿
   - `.gitignore` 업데이트 (Python 관련 추가)

#### 결과
✅ Next.js 개발 서버 정상 실행 (http://localhost:3000)
✅ 모든 의존성 설치 완료
✅ 프로젝트 구조 완성

---

## 🔍 Session 2: 실제 API 구조 파악 (2026-02-28)

### 2.1 API 명세 확인의 중요성

**핵심 깨달음:** 추측으로 개발하지 않고, **실제 API를 호출해서 응답 구조를 파악**하는 것이 중요!

#### 진행 과정

1. **API 엔드포인트 확인**
   - 사용자가 제공: `https://apis.data.go.kr/1471000/FoodNtrCpntDbInfo02`
   - 실제 엔드포인트: `getFoodNtrCpntDbInq02`

2. **API 키 설정**
   - 일반 인증키(Decoding): `a6bcca5940794077...`
   - `.env.local`에 저장

3. **첫 API 테스트 호출**
   ```javascript
   // test-api.js
   const response = await axios.get(API_URL, {
     params: {
       serviceKey: API_KEY,
       pageNo: 1,
       numOfRows: 3,
       type: 'json'
     }
   });
   ```

   **발견사항:**
   - 총 **270,199개** 식품 데이터 보유
   - 응답 구조: `{ header, body: { pageNo, totalCount, numOfRows, items } }`
   - 필드명이 `AMT_NUM1`, `AMT_NUM2`, ... `AMT_NUM157` 형식!

4. **검색 파라미터 테스트**
   ```javascript
   // 다양한 파라미터명 시도
   { desc_kor: '닭' }        // ✗ 작동 안함
   { food_Nm_Kr: '닭' }      // ✗ 작동 안함
   { foodName: '닭' }        // ✗ 작동 안함
   { FOOD_NM_KR: '닭' }      // ✅ 작동! (8,548개 결과)
   ```

### 2.2 AMT_NUM 필드 매핑 파악

**문제:** `AMT_NUM1`이 무슨 영양소인지 알 수 없음

**해결:**
1. 사용자가 `출력메세지_식품영양성분DB정보.xlsx` 파일 제공
2. Python pandas로 Excel 파일 파싱
   ```python
   df = pd.read_excel('출력메세지_식품영양성분DB정보.xlsx')
   amt_fields = df[df['paramtrNm'].str.contains('AMT_NUM')]
   ```

3. **AMT_NUM 매핑 정보 추출 성공!**
   ```
   AMT_NUM1: 에너지(kcal)
   AMT_NUM2: 수분(g)
   AMT_NUM3: 단백질(g)
   AMT_NUM4: 지방(g)
   AMT_NUM6: 탄수화물(g)
   AMT_NUM7: 당류(g)
   AMT_NUM8: 식이섬유(g)
   AMT_NUM9: 칼슘(mg)
   AMT_NUM10: 철(mg)
   AMT_NUM13: 나트륨(mg)
   AMT_NUM14: 비타민 A(μg RAE)
   AMT_NUM18: 비타민 B1(mg)
   AMT_NUM19: 비타민 B2(mg)
   AMT_NUM21: 비타민 C(mg)
   ... (총 157개 필드)
   ```

4. `amt_num_mapping.json` 파일로 저장 (참고용)

---

## 🏗️ Session 3: 타입 정의 및 API 클라이언트 구현

### 3.1 타입 설계 전략

**핵심 아이디어:** Raw API 응답과 사용자 친화적 타입 분리

#### `types/food.ts`

1. **Raw API 응답 타입** (`FoodItemRaw`)
   ```typescript
   interface FoodItemRaw {
     NUM: string;
     FOOD_CD: string;
     FOOD_NM_KR: string;
     AMT_NUM1?: string;  // 에너지(kcal)
     AMT_NUM2?: string;  // 수분(g)
     AMT_NUM3?: string;  // 단백질(g)
     // ... AMT_NUM157까지
   }
   ```

2. **사용자 친화적 타입** (`FoodItem`)
   ```typescript
   interface FoodItem {
     foodCode: string;
     foodName: string;
     calories?: number;    // AMT_NUM1 변환
     protein?: number;     // AMT_NUM3 변환
     fat?: number;         // AMT_NUM4 변환
     carbohydrate?: number; // AMT_NUM6 변환
     sodium?: number;      // AMT_NUM13 변환
     // ... 사람이 읽기 쉬운 필드명
   }
   ```

### 3.2 변환 유틸리티

**`lib/utils/food-converter.ts`**

```typescript
function parseNumber(value?: string | null): number | undefined {
  if (!value || value === '' || value === 'null') return undefined;
  const num = parseFloat(value);
  return isNaN(num) ? undefined : num;
}

export function convertFoodItem(raw: FoodItemRaw): FoodItem {
  return {
    foodCode: raw.FOOD_CD,
    foodName: raw.FOOD_NM_KR,
    calories: parseNumber(raw.AMT_NUM1),
    protein: parseNumber(raw.AMT_NUM3),
    // ... 모든 필드 매핑
  };
}
```

**핵심 기능:**
- 문자열 → 숫자 안전 변환
- 빈 값/null 처리
- AMT_NUM → 의미있는 필드명 매핑

### 3.3 API 클라이언트 구현

**`lib/api/food-api.ts`**

#### 주요 함수

1. **`searchFoods(filter)`**
   - 식품명 검색
   - 영양성분 범위 필터링 (클라이언트 사이드)
   - 페이지네이션
   ```typescript
   const result = await searchFoods({
     foodName: '닭',
     proteinMin: 15,
     numOfRows: 10
   });
   ```

2. **`getFoodByCode(foodCode)`**
   - 식품 코드로 상세 조회
   - 비교 기능에 사용

3. **`getFoodsByCodes(codes[])`**
   - 여러 식품 동시 조회 (최대 3개 비교)

4. **편의 함수들**
   - `getHighProteinFoods()` - 고단백 식품
   - `getLowSodiumFoods()` - 저나트륨 식품
   - `getLowCalorieFoods()` - 저칼로리 식품

### 3.4 영양성분 상수

**`lib/constants/nutrition.ts`**

- 1일 영양섭취 기준치
- 영양소 한글 라벨/단위
- 건강 목표별 추천 범위
- 차트 색상 팔레트

---

## ✅ Session 4: API 클라이언트 테스트

### 4.1 테스트 결과

```javascript
// test-food-api.js
const response = await axios.get(API_URL, {
  params: {
    serviceKey: API_KEY,
    FOOD_NM_KR: '닭',
    pageNo: 1,
    numOfRows: 3,
    type: 'json'
  }
});
```

**결과:**
```
Total results: 8548
Foods:
  1. 덮밥_닭고기
     - Calories: 125kcal
     - Protein: 11.4g
     - Fat: 2.18g
     - Carbs: 14.82g
     - Sodium: 153mg
  2. 샌드위치_닭가슴살
     - Calories: 240kcal
     - Protein: 12.18g
     ...
```

✅ API 호출 성공
✅ 데이터 변환 정상 작동
✅ 타입 안정성 확보

---

## 📊 현재 완성도

### Sprint 1-A: 프로젝트 기반 및 검색 기능

- [x] **Step 1: 프로젝트 초기 설정**
  - [x] Next.js 프로젝트 생성
  - [x] 의존성 설치
  - [x] 폴더 구조 생성
  - [x] 환경변수 설정
  - [x] shadcn/ui 초기화

- [x] **Step 2: 타입 정의 및 API 클라이언트**
  - [x] `types/food.ts` - Raw/Friendly 타입 분리
  - [x] `types/nutrition.ts` - 영양성분 타입
  - [x] `lib/api/food-api.ts` - 완전한 API 클라이언트
  - [x] `lib/utils/food-converter.ts` - 변환 유틸리티
  - [x] `lib/constants/nutrition.ts` - 영양 상수
  - [x] 실제 API 테스트 완료

- [ ] **Step 3: 식품 검색 UI 개발** (다음 단계)
  - [ ] SearchForm 컴포넌트
  - [ ] FilterPanel 컴포넌트
  - [ ] SearchResults 컴포넌트

---

## 🎓 배운 점 (Lessons Learned)

### 1. **API 먼저 확인하라**
- 추측으로 코드 작성 ❌
- 실제 API 호출 후 응답 구조 파악 ✅
- 문서가 없으면 직접 테스트

### 2. **타입 설계의 중요성**
- Raw 응답과 사용자 타입 분리
- 변환 레이어로 복잡도 감소
- TypeScript로 안정성 확보

### 3. **단계별 검증**
- 각 단계마다 테스트
- 작은 성공을 쌓아가기
- 문제 발생 시 즉시 수정

### 4. **AI와의 협업**
- 명확한 요구사항 전달
- 중간 결과물 확인 요청
- 의문점은 바로 질문

---

## 📁 프로젝트 구조 (현재)

```
nutritrend-dashboard/
├── app/
│   ├── (dashboard)/              # 대시보드 라우트 그룹
│   │   ├── search/              # 식품 검색 (미구현)
│   │   ├── nutrition/           # 영양성분 대시보드 (미구현)
│   │   └── trends/              # 트렌드 뉴스 (미구현)
│   ├── api/                     # API 라우트
│   │   ├── food/               # 식품 검색 API (미구현)
│   │   ├── crawl/              # 크롤링 API (미구현)
│   │   └── email/              # 이메일 API (미구현)
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/                      # shadcn/ui 컴포넌트
│   ├── search/                  # 검색 관련 (미구현)
│   ├── nutrition/               # 영양 관련 (미구현)
│   └── trends/                  # 트렌드 관련 (미구현)
├── lib/
│   ├── api/
│   │   └── food-api.ts          # ✅ 식품 API 클라이언트
│   ├── utils/
│   │   ├── food-converter.ts    # ✅ 데이터 변환 유틸리티
│   │   └── utils.ts             # shadcn 유틸
│   └── constants/
│       └── nutrition.ts         # ✅ 영양 상수
├── types/
│   ├── food.ts                  # ✅ 식품 타입 정의
│   └── nutrition.ts             # ✅ 영양성분 타입
├── crawler/                     # Python 크롤러 (미구현)
│   └── parsers/
├── venv/                        # Python 가상환경
├── .env.local                   # 환경변수 (API 키)
├── .env.example                 # 환경변수 템플릿
└── package.json
```

---

## 🧪 Session 5: API 통합 테스트 및 오류 수정 (2026-03-01)

### 5.1 테스트 페이지 구현

**목표:** 구현한 API 클라이언트가 실제로 작동하는지 확인

#### 진행 과정

1. **`app/page.tsx` 테스트 페이지 생성**
   - 식품명 검색 폼
   - 검색 결과 카드 UI (열량, 단백질, 지방, 탄수화물, 나트륨)
   - 로딩/에러 상태 처리

### 5.2 발견된 오류 및 해결

#### 오류 1: 환경변수 접근 에러

**문제:**
```
⨯ Error: Environment variable "FOOD_SAFETY_API_KEY" is trying to be accessed on the client,
but it's not prefixed with "NEXT_PUBLIC_".
```

**원인:**
- `app/page.tsx`는 클라이언트 컴포넌트 (`'use client'`)
- 클라이언트에서 `lib/api/food-api.ts`를 직접 호출
- `food-api.ts`가 `process.env.FOOD_SAFETY_API_KEY` 사용
- **Next.js 규칙:** 클라이언트는 `NEXT_PUBLIC_` 접두사 없이 환경변수 접근 불가

**해결책:**
- **API Route 패턴** 적용 (Next.js 베스트 프랙티스)
- `app/api/food/search/route.ts` 생성 (서버사이드)
  ```typescript
  export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const foodName = searchParams.get('foodName');
    const numOfRows = parseInt(searchParams.get('numOfRows') || '10');

    const result = await searchFoods({ foodName, numOfRows });
    return NextResponse.json(result);
  }
  ```
- `app/page.tsx`에서 내부 API Route 호출로 변경
  ```typescript
  const response = await fetch(
    `/api/food/search?foodName=${encodeURIComponent(keyword)}&numOfRows=10`
  );
  ```

**배운 점:**
- ✅ API 키는 절대 클라이언트에 노출하면 안됨
- ✅ Next.js API Routes로 서버사이드에서 외부 API 호출
- ✅ 클라이언트는 내부 API Route만 호출

#### 오류 2: React Hydration 미스매치

**문제:**
```
⚠️ A tree hydrated but some attributes of the server rendered HTML didn't match
the client properties.

Attributes that differ between the server and client:
  - data-new-gr-c-s-check-loaded
  - data-gr-ext-installed
```

**원인:**
- 브라우저 확장 프로그램(Grammarly 등)이 `<html>`, `<body>` 태그에 속성 추가
- 서버 렌더링 HTML과 클라이언트 하이드레이션 시 HTML 불일치

**해결책 1:** `app/page.tsx`에 마운트 체크 추가
```typescript
const [mounted, setMounted] = useState(false);

useEffect(() => {
  setMounted(true);
}, []);

if (!mounted) {
  return null;  // 서버 렌더링 시 아무것도 렌더링하지 않음
}
```

**해결책 2:** `app/layout.tsx`에 `suppressHydrationWarning` 추가
```typescript
<html lang="ko" suppressHydrationWarning>
  <body suppressHydrationWarning>
    {children}
  </body>
</html>
```

**배운 점:**
- ✅ 브라우저 확장이 DOM을 수정할 수 있음
- ✅ `suppressHydrationWarning`으로 무해한 경고 억제
- ✅ 마운트 상태로 클라이언트 전용 렌더링 제어

#### 오류 3: 개발 서버 락 파일 충돌

**문제:**
```
Error: Unable to acquire lock at .next/dev/lock
```

**해결:**
```bash
rm -rf .next && pnpm dev
```

### 5.3 테스트 결과

✅ **성공적인 테스트:**
- 검색어 "닭" 입력 → 8,548개 결과 반환
- 영양성분 데이터 정상 표시 (열량, 단백질, 지방, 탄수화물, 나트륨)
- API Route 패턴 정상 작동
- 타입 안정성 확보 (TypeScript 컴파일 오류 없음)

**예시 검색 결과:**
```
1. 덮밥_닭고기
   열량: 125kcal | 단백질: 11.4g | 지방: 2.2g | 탄수화물: 14.8g | 나트륨: 153mg

2. 샌드위치_닭가슴살
   열량: 240kcal | 단백질: 12.2g | 지방: 9.6g | 탄수화물: 25.4g | 나트륨: 510mg
```

---

## 📊 현재 완성도 (업데이트)

### Sprint 1-A: 프로젝트 기반 및 검색 기능

- [x] **Step 1: 프로젝트 초기 설정**
  - [x] Next.js 프로젝트 생성
  - [x] 의존성 설치
  - [x] 폴더 구조 생성
  - [x] 환경변수 설정
  - [x] shadcn/ui 초기화

- [x] **Step 2: 타입 정의 및 API 클라이언트**
  - [x] `types/food.ts` - Raw/Friendly 타입 분리
  - [x] `types/nutrition.ts` - 영양성분 타입
  - [x] `lib/api/food-api.ts` - 완전한 API 클라이언트
  - [x] `lib/utils/food-converter.ts` - 변환 유틸리티
  - [x] `lib/constants/nutrition.ts` - 영양 상수
  - [x] 실제 API 테스트 완료

- [x] **Step 2.5: API 통합 테스트** ✨ **NEW**
  - [x] `app/api/food/search/route.ts` - API Route 구현
  - [x] `app/page.tsx` - 테스트 페이지 구현
  - [x] 환경변수 접근 패턴 수정
  - [x] Hydration 오류 해결
  - [x] 실제 검색 기능 동작 확인

- [ ] **Step 3: 식품 검색 UI 개발** (다음 단계)
  - [ ] SearchForm 컴포넌트
  - [ ] FilterPanel 컴포넌트
  - [ ] SearchResults 컴포넌트

---

## 🎓 배운 점 (업데이트)

### 5. **Next.js 환경변수 보안**
- 클라이언트 컴포넌트는 `NEXT_PUBLIC_` 접두사 필수
- API 키는 절대 클라이언트 노출 금지
- API Route로 서버사이드 처리

### 6. **React Hydration 이해**
- SSR/CSR HTML 불일치 원인 파악
- 브라우저 확장의 영향
- `suppressHydrationWarning` 적절한 사용

### 7. **실제 작동 확인의 중요성**
- 코드 작성 후 즉시 테스트
- 에러 발생 시 즉시 수정
- 단계별 검증으로 안정성 확보

---

## 🚀 다음 단계

### Sprint 1-A: Step 3 - 식품 검색 UI 컴포넌트 개발

현재 `app/page.tsx`는 프로토타입 테스트 페이지입니다.
이제 **재사용 가능한 컴포넌트 기반 아키텍처**로 전환해야 합니다.

#### 개발 계획:

1. **SearchForm 컴포넌트** (`components/search/SearchForm.tsx`)
   - 식품명 입력 필드
   - 검색 버튼
   - 유효성 검사
   - 로딩 상태 표시

2. **FilterPanel 컴포넌트** (`components/search/FilterPanel.tsx`)
   - 영양성분 범위 필터 (단백질, 지방, 탄수화물, 나트륨 등)
   - 슬라이더 또는 입력 필드
   - 필터 초기화 기능

3. **SearchResults 컴포넌트** (`components/search/SearchResults.tsx`)
   - 검색 결과 테이블/카드 뷰
   - 정렬 기능 (영양성분별)
   - 페이지네이션
   - 식품 상세보기 모달

4. **통합 페이지** (`app/(dashboard)/search/page.tsx`)
   - 위 컴포넌트들을 조합
   - Zustand로 전역 상태 관리
   - TanStack Query로 서버 상태 캐싱

---

## 💡 참고 자료

- [식품의약품안전처 API](https://www.data.go.kr/data/15127578/openapi.do)
- [Next.js 공식 문서](https://nextjs.org/docs)
- [Next.js API Routes](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)
- [shadcn/ui](https://ui.shadcn.com/)
- [Recharts](https://recharts.org/)

---

## 🎨 Session 6: Sprint 1-A 완성 - 검색 UI 컴포넌트 개발 (2026-03-01)

### 6.1 컴포넌트 아키텍처 설계

**목표:** 재사용 가능한 검색 UI 컴포넌트 개발

#### 구현된 컴포넌트

1. **SearchForm** (`components/search/SearchForm.tsx`)
   - 식품명 검색 입력 필드
   - 검색 버튼 (로딩 상태 표시)
   - Enter 키 제출 지원
   - shadcn/ui Input, Button 사용

2. **FilterPanel** (`components/search/FilterPanel.tsx`)
   - 영양성분별 범위 필터
   - 열량, 단백질, 지방, 탄수화물, 나트륨 필터
   - 최소/최대 입력 필드
   - 필터 초기화 기능
   - 검색 결과 없을 때 비활성화

3. **SearchResults** (`components/search/SearchResults.tsx`)
   - 검색 결과 카드 뷰
   - 영양성분 정렬 기능 (Select 드롭다운)
   - 로딩 스켈레톤 UI
   - 빈 상태 처리
   - 식품 클릭 → 비교 목록 추가

4. **검색 페이지 통합** (`app/(dashboard)/page.tsx`)
   - 모든 컴포넌트 조합
   - 클라이언트 사이드 필터링 & 정렬
   - 상태 관리 (useState)
   - API 호출 처리

### 6.2 네비게이션 구조 수정

**문제:** "search 페이지에서 홈버튼을 누르면 왜 예전 버전의 페이지로 돌아와?"

**해결:**
- `app/(dashboard)/search/page.tsx` → `app/(dashboard)/page.tsx`로 이동
- 기존 `app/page.tsx` (테스트 페이지) 삭제
- 검색 페이지가 메인 페이지로 설정됨
- `app/(dashboard)/layout.tsx` 네비게이션 링크 업데이트 (`/search` → `/`)

### 6.3 문자 인코딩 이슈 해결

**발견:** "신라면 제파이 �c얌맛 멀티팩" - API 응답에 깨진 문자 포함

**조사:**
1. Node.js로 직접 API 호출 → 정상 응답
2. 결론: **API 데이터베이스 자체에 일부 레코드의 인코딩 문제 존재**

**해결책:**
- `lib/utils/text-utils.ts` 생성
  - `hasBrokenCharacters()` - Unicode replacement character 감지
  - `sanitizeBrokenText()` - 깨진 문자를 '*'로 대체
  - `formatTextWithWarning()` - 경고 정보 반환

- `SearchResults.tsx` 수정
  - AlertCircle 아이콘으로 경고 표시
  - 툴팁: "일부 글자가 올바르게 표시되지 않을 수 있습니다 (API 데이터 인코딩 문제)"

**배운 점:**
- ✅ 외부 API 데이터 품질 문제는 우리가 완전히 통제할 수 없음
- ✅ 사용자에게 명확하게 설명하는 것이 최선
- ✅ 방어적 프로그래밍 - 데이터 검증 및 안전 처리

### 6.4 Sprint 1-A 완료

✅ **완성된 기능:**
- 식품 검색 (270,199개 데이터베이스)
- 영양성분 필터링 (클라이언트 사이드)
- 결과 정렬 (영양소별)
- 반응형 UI (모바일/데스크톱)
- 로딩/에러 상태 처리
- 깨진 문자 감지 및 경고

---

## 🎯 Session 7: Sprint 1-B - 영양성분 대시보드 개발 (2026-03-01)

### 7.1 상태 관리 - Zustand Store

**목표:** 여러 페이지에서 선택한 식품 공유

#### `lib/store/food-store.ts` 구현

```typescript
interface FoodStore {
  selectedFoods: FoodItem[];       // 최대 3개
  addFood: (food: FoodItem) => void;
  removeFood: (foodCode: string) => void;
  clearFoods: () => void;
  isSelected: (foodCode: string) => boolean;
  canAddMore: () => boolean;
}
```

**핵심 기능:**
- 최대 3개 식품 선택 제한
- 중복 선택 방지
- 전역 상태로 검색 페이지 ↔ 영양 페이지 간 데이터 공유

### 7.2 플로팅 버튼 UI

**검색 페이지에 추가:**
- 우측 하단 고정 버튼
- 선택된 식품 개수 표시
- "N개 식품 분석하기" 버튼 → `/nutrition` 페이지로 이동
- 선택된 식품 이름 목록 표시 (사용자 요청)
- 개별 X 버튼으로 식품 제거 (hover 시 표시)

### 7.3 영양성분 차트 컴포넌트

#### 1. **NutritionRadarChart** (`components/nutrition/NutritionRadarChart.tsx`)

**기능:**
- 6가지 주요 영양소를 레이더 차트로 표시
  - 단백질, 탄수화물, 지방, 나트륨, 칼슘, 철
- **1일 권장섭취량 대비 백분율**로 표시
- Recharts `RadarChart` 사용
- 최대 3개 식품 동시 비교 (색상: 파랑, 초록, 주황)

**예시:**
```
단백질: 닭가슴살(82%) vs 쌀밥(18%)
```

#### 2. **NutritionBarChart** (`components/nutrition/NutritionBarChart.tsx`)

**기능:**
- 5가지 주요 영양소를 막대 그래프로 표시
  - 열량, 단백질, 지방, 탄수화물, 나트륨
- **절대값** 비교 (g, mg, kcal)
- Recharts `BarChart` 사용
- 반응형 레이아웃

#### 3. **ComparePanel** (`components/nutrition/ComparePanel.tsx`)

**기능:**
- 선택된 식품 목록 카드 형식 표시
- 각 카드에 주요 영양성분 요약
- 개별 삭제 버튼
- "전체 삭제" 버튼

### 7.4 영양 분석 페이지

**`app/(dashboard)/nutrition/page.tsx`**

**구조:**
1. 페이지 헤더
2. ComparePanel (선택된 식품 확인)
3. 차트 그리드 (2열 레이아웃)
   - 레이더 차트 (좌)
   - 막대 그래프 (우)
4. 차트 보는 법 안내

**빈 상태 처리:**
- 선택된 식품 없으면 "식품 검색하러 가기" 버튼 표시

### 7.5 상수 파일 UTF-8 인코딩 오류

**문제:**
```
./lib/constants/nutrition.ts
Reading source code for parsing failed
invalid utf-8 sequence of 1 bytes from index 8
```

**원인:** 파일 저장 시 인코딩 문제 (한글 주석 포함)

**해결:** 파일 전체를 올바른 UTF-8 인코딩으로 재작성

### 7.6 Sprint 1-B 완료

✅ **완성된 기능:**
- Zustand 전역 상태 관리
- 식품 선택 시스템 (최대 3개)
- 플로팅 버튼 UI (선택된 식품 표시 + 개별 제거)
- 레이더 차트 (권장섭취량 대비 %)
- 막대 그래프 (절대값 비교)
- 식품 비교 패널
- 반응형 차트 레이아웃

---

## ✨ Session 8: 추가 기능 개선 (2026-03-01)

**사용자 요청:** "옵션 1부터 진행하자" - 페이지네이션, 검색 기록, 즐겨찾기, 데이터 다운로드

### 8.1 페이지네이션

**목표:** 검색 결과 페이지 단위로 탐색

#### 구현 내용

1. **shadcn/ui Pagination 컴포넌트 설치**
   ```bash
   pnpm dlx shadcn@latest add pagination
   ```

2. **검색 페이지 수정** (`app/(dashboard)/page.tsx`)
   - `currentPage`, `itemsPerPage` 상태 추가
   - `handleSearch`에 page 파라미터 추가
   - `handlePageChange` 함수 구현 (페이지 변경 + 최상단 스크롤)
   - API 호출 시 `pageNo`, `numOfRows` 파라미터 전달

3. **Pagination UI**
   - 페이지당 20개 아이템 표시
   - 최대 5개 페이지 번호 표시 (현재 페이지 중심)
   - 첫 페이지/마지막 페이지 항상 표시
   - "..." 생략 기호 (Ellipsis)
   - Previous/Next 버튼
   - 현재 페이지 / 전체 페이지 정보 텍스트

**위치:** `app/(dashboard)/page.tsx:234-334`

### 8.2 검색 기록 (LocalStorage)

**목표:** 최근 검색어 저장 및 재검색 편의성

#### 구현 내용

1. **검색 기록 훅** (`lib/hooks/use-search-history.ts`)
   ```typescript
   interface SearchHistoryItem {
     keyword: string;
     timestamp: number;
   }
   ```
   - 최대 10개 검색어 저장
   - 중복 검색어는 최신으로 업데이트
   - `addSearch()`, `removeSearch()`, `clearHistory()`
   - LocalStorage 키: `nutritrend_search_history`

2. **검색 기록 UI** (`components/search/SearchHistory.tsx`)
   - 최근 검색어를 알약 형태 버튼으로 표시
   - 클릭 → 재검색
   - Hover 시 X 버튼으로 개별 삭제
   - "전체 삭제" 버튼
   - 기록 없으면 자동 숨김

3. **검색 페이지 통합**
   - 검색 성공 시 자동으로 검색 기록에 추가
   - 페이지 상단에 검색 기록 표시

**SSR 호환:**
- `mounted` 상태로 클라이언트 렌더링만 수행
- 서버 렌더링 시 `null` 반환

### 8.3 즐겨찾기 (LocalStorage)

**목표:** 자주 찾는 식품 빠른 접근

#### 구현 내용

1. **즐겨찾기 훅** (`lib/hooks/use-favorites.ts`)
   ```typescript
   function useFavorites() {
     favorites: FoodItem[];
     addFavorite(food: FoodItem): void;
     removeFavorite(foodCode: string): void;
     isFavorite(foodCode: string): boolean;
     toggleFavorite(food: FoodItem): void;
     clearFavorites(): void;
     canAddMore(): boolean;
   }
   ```
   - 최대 20개 즐겨찾기
   - LocalStorage 키: `nutritrend_favorites`
   - 전체 FoodItem 객체 저장 (영양성분 포함)

2. **즐겨찾기 버튼 추가** (`SearchResults.tsx`)
   - 각 검색 결과에 별표(Star) 아이콘 추가
   - 즐겨찾기 상태에 따라 색상 변경 (회색 ↔ 노란색)
   - 클릭으로 토글
   - 채워진 별 / 빈 별 구분

3. **즐겨찾기 목록 UI** (`components/search/FavoritesList.tsx`)
   - 그리드 레이아웃 (1~3열 반응형)
   - 각 카드에 식품명 + 주요 영양성분 (열량, 단백질)
   - 클릭 → 식품 선택 (비교 목록 추가)
   - Hover 시 X 버튼으로 제거
   - "전체 삭제" 버튼
   - 즐겨찾기 개수 표시

4. **검색 페이지 통합**
   - 검색 기록 아래에 즐겨찾기 목록 표시
   - 즐겨찾기 없으면 자동 숨김

### 8.4 CSV/Excel 다운로드

**목표:** 영양성분 데이터를 파일로 저장

#### 구현 내용

1. **xlsx 라이브러리 설치**
   ```bash
   pnpm add xlsx
   ```

2. **데이터 변환 유틸리티** (`lib/utils/export-utils.ts`)

   **convertToCSV():**
   - FoodItem[] → CSV 문자열 변환
   - UTF-8 BOM 추가 (Excel 한글 깨짐 방지)
   - 쉼표/따옴표/줄바꿈 이스케이프 처리
   - 19개 컬럼 포함 (식품명, 코드, 영양성분, 출처)

   **convertToExcel():**
   - FoodItem[] → Excel WorkBook 변환
   - `json_to_sheet()` 사용
   - 열 너비 자동 조정
   - 워크시트명: "영양성분"

   **downloadCSV() / downloadExcel():**
   - Blob 생성 및 다운로드
   - 타임스탬프 포함 파일명 자동 생성
   - 예: `nutrition_comparison_2026-03-01T10-30-15.xlsx`

3. **영양 분석 페이지에 다운로드 버튼 추가**
   - CSV 다운로드 버튼 (FileText 아이콘)
   - Excel 다운로드 버튼 (FileSpreadsheet 아이콘)
   - 선택된 식품이 있을 때만 표시
   - 클릭 시 즉시 다운로드 시작

**다운로드 데이터 예시:**
```csv
식품명,식품코드,식품분류,1회 제공량,열량(kcal),탄수화물(g),...
닭가슴살,D123456,육류,100g,165.0,0.0,31.0,...
현미밥,R789012,곡류,210g,312.0,65.2,6.5,...
```

### 8.5 완성도 요약

✅ **페이지네이션:**
- 20개/페이지
- 페이지 번호 네비게이션
- 부드러운 스크롤

✅ **검색 기록:**
- 최근 10개 저장
- 클릭 재검색
- 개별/전체 삭제

✅ **즐겨찾기:**
- 최대 20개 저장
- 별표 버튼으로 토글
- 그리드 레이아웃 목록
- 빠른 식품 선택

✅ **데이터 다운로드:**
- CSV 형식 (UTF-8 BOM)
- Excel 형식 (.xlsx)
- 19개 영양성분 포함
- 타임스탬프 파일명

---

## 📊 현재 완성도 (최종)

### ✅ Sprint 1-A: 식품 검색 기능 (완료)
- [x] API 클라이언트 및 타입 정의
- [x] 검색 폼 컴포넌트
- [x] 필터 패널 (영양성분 범위)
- [x] 검색 결과 표시 (정렬, 카드 뷰)
- [x] 깨진 문자 감지 및 경고
- [x] 페이지네이션
- [x] 검색 기록 (LocalStorage)
- [x] 즐겨찾기 (LocalStorage)

### ✅ Sprint 1-B: 영양성분 대시보드 (완료)
- [x] Zustand 상태 관리
- [x] 식품 선택 시스템 (최대 3개)
- [x] 플로팅 버튼 UI
- [x] 레이더 차트 (권장섭취량 대비)
- [x] 막대 그래프 (절대값 비교)
- [x] 비교 패널
- [x] CSV/Excel 다운로드

### 🚀 Sprint 2-A: 뉴스 크롤러 및 AI 트렌드 분석 (다음 단계)
- [ ] Naver News API 연동
- [ ] Python 크롤러 구현
- [ ] Claude API를 통한 트렌드 분석
- [ ] 트렌드 대시보드 UI
- [ ] 크롤링 스케줄링 (node-cron)

### 🚀 Sprint 2-B: 이메일 구독 시스템 (예정)
- [ ] SQLite + Prisma 데이터베이스 설계
- [ ] 구독자 관리 API
- [ ] 구독/해지 UI
- [ ] Nodemailer 이메일 발송
- [ ] HTML 이메일 템플릿

---

## 🎓 배운 점 (최종)

### 8. **LocalStorage 활용**
- SSR 환경에서 mounted 체크 필수
- JSON.stringify/parse로 객체 저장
- 키 네이밍 컨벤션 (`앱명_기능명`)
- 최대 용량 고려 (5-10MB)

### 9. **파일 다운로드 구현**
- Blob API로 브라우저 다운로드
- UTF-8 BOM으로 Excel 한글 지원
- URL.createObjectURL() 메모리 관리 (revoke 필수)
- 타임스탬프로 파일명 중복 방지

### 10. **점진적 개선의 가치**
- MVP 완성 후 사용자 피드백 반영
- 작은 기능 추가로 UX 크게 향상
- 검색 기록/즐겨찾기로 재방문 유도
- 데이터 다운로드로 사용자 권한 강화

---

## 📁 프로젝트 구조 (최신)

```
nutritrend-dashboard/
├── app/
│   ├── (dashboard)/
│   │   ├── page.tsx                     # ✅ 검색 페이지 (메인)
│   │   ├── nutrition/
│   │   │   └── page.tsx                 # ✅ 영양 분석 페이지
│   │   ├── trends/                      # ⏳ 트렌드 페이지 (예정)
│   │   └── layout.tsx                   # ✅ 대시보드 레이아웃
│   ├── api/
│   │   ├── food/
│   │   │   └── search/
│   │   │       └── route.ts             # ✅ 식품 검색 API
│   │   ├── crawl/                       # ⏳ 크롤링 API (예정)
│   │   └── email/                       # ⏳ 이메일 API (예정)
│   ├── globals.css
│   ├── layout.tsx
│   └── favicon.ico
├── components/
│   ├── ui/                              # ✅ shadcn/ui 컴포넌트
│   ├── search/
│   │   ├── SearchForm.tsx               # ✅ 검색 폼
│   │   ├── FilterPanel.tsx              # ✅ 필터 패널
│   │   ├── SearchResults.tsx            # ✅ 검색 결과
│   │   ├── SearchHistory.tsx            # ✅ 검색 기록
│   │   └── FavoritesList.tsx            # ✅ 즐겨찾기 목록
│   ├── nutrition/
│   │   ├── NutritionRadarChart.tsx      # ✅ 레이더 차트
│   │   ├── NutritionBarChart.tsx        # ✅ 막대 그래프
│   │   └── ComparePanel.tsx             # ✅ 비교 패널
│   └── trends/                          # ⏳ 트렌드 컴포넌트 (예정)
├── lib/
│   ├── api/
│   │   └── food-api.ts                  # ✅ 식품 API 클라이언트
│   ├── utils/
│   │   ├── food-converter.ts            # ✅ 데이터 변환
│   │   ├── text-utils.ts                # ✅ 텍스트 유틸리티
│   │   ├── export-utils.ts              # ✅ CSV/Excel 변환
│   │   └── utils.ts                     # ✅ shadcn 유틸
│   ├── constants/
│   │   └── nutrition.ts                 # ✅ 영양 상수
│   ├── hooks/
│   │   ├── use-search-history.ts        # ✅ 검색 기록 훅
│   │   └── use-favorites.ts             # ✅ 즐겨찾기 훅
│   └── store/
│       └── food-store.ts                # ✅ Zustand 스토어
├── types/
│   ├── food.ts                          # ✅ 식품 타입
│   └── nutrition.ts                     # ✅ 영양성분 타입
├── crawler/                             # ⏳ Python 크롤러 (예정)
├── venv/                                # Python 가상환경
├── .env.local                           # 환경변수
├── DEVELOPMENT_LOG.md                   # 개발 로그 (이 파일)
└── package.json
```

---

## 💡 참고 자료

- [식품의약품안전처 API](https://www.data.go.kr/data/15127578/openapi.do)
- [Next.js 공식 문서](https://nextjs.org/docs)
- [shadcn/ui](https://ui.shadcn.com/)
- [Recharts](https://recharts.org/)
- [Zustand](https://github.com/pmndrs/zustand)
- [SheetJS (xlsx)](https://docs.sheetjs.com/)

---

## 🤖 Session 9: Sprint 2-A - 뉴스 크롤러 및 AI 트렌드 분석 (2026-03-01)

### 9.1 API 키 설정

**목표:** Naver News API 및 Claude API 연동 준비

#### 진행 과정

1. **Naver News API 발급**
   - Client ID: `YOUR_NAVER_CLIENT_ID`
   - Client Secret: `YOUR_NAVER_CLIENT_SECRET`
   - `.env.local`에 추가

2. **Anthropic Claude API 발급**
   - API Key 발급 및 $5 크레딧 충전
   - `.env.local`에 추가
   - Model: `claude-sonnet-4-20250514`

3. **Anthropic SDK 설치**
   ```bash
   pnpm add @anthropic-ai/sdk
   ```

### 9.2 뉴스 관련 타입 정의

**`types/news.ts` 생성**

주요 타입:
- `NaverNewsItemRaw` - Naver API Raw 응답
- `NewsItem` - 사용자 친화적 뉴스 아이템
- `NewsSearchFilter` - 검색 필터
- `NewsSearchResult` - 검색 결과
- `TrendAnalysis` - Claude AI 분석 결과
- `TrendKeyword` - 키워드 설정
- `CrawlJob` - 크롤링 작업 상태

### 9.3 뉴스 유틸리티 함수

**`lib/utils/news-utils.ts` 생성**

핵심 기능:
- `stripHtmlTags()` - HTML 태그 제거 및 엔티티 디코딩
- `parseRFC1123Date()` - RFC 1123 날짜 파싱
- `formatNewsDate()` - 날짜 포맷팅
- `generateNewsId()` - URL 기반 고유 ID 생성
- `extractKeywords()` - 텍스트에서 키워드 추출
- `getRelativeTime()` - 상대 시간 표시 (예: "3시간 전")

**중요:** Date 객체와 문자열 모두 처리 가능하도록 타입 지원

### 9.4 Naver News API 클라이언트

**`lib/api/news-api.ts` 구현**

#### 주요 함수

1. **`searchNews(filter)`**
   - 키워드 기반 뉴스 검색
   - 정렬: 날짜순(date) 또는 유사도순(sim)
   - 페이지네이션 지원
   ```typescript
   const result = await searchNews({
     query: '건강식품',
     display: 10,
     sort: 'date'
   });
   ```

2. **`searchNewsByKeywords(keywords[])`**
   - 여러 키워드 배치 검색
   - Promise.all로 병렬 처리

3. **`getLatestNews(keyword, limit)`**
   - 특정 키워드의 최신 뉴스 조회

4. **`getFoodTrendNews(limit)`**
   - 식품 관련 트렌드 뉴스 조회
   - 기본 키워드: '식품 트렌드', '건강식품', '영양', '다이어트 식품'

**API 설정:**
- Base URL: `https://openapi.naver.com/v1/search/news.json`
- Headers: `X-Naver-Client-Id`, `X-Naver-Client-Secret`
- Timeout: 10초

### 9.5 Claude API 트렌드 분석

**`lib/api/claude-api.ts` 구현**

#### `analyzeTrend(newsItems, keyword)`

**프롬프트 구조:**
```
다음은 "{keyword}" 키워드로 검색한 최신 뉴스 N개입니다.

[뉴스 목록...]

위 뉴스들을 분석하여 다음 형식으로 요약해주세요:

1. 주요 트렌드 요약 (200-400자)
2. 핵심 키워드 (3-5개)
3. 감정 분석 (positive/neutral/negative)
```

**응답 파싱:**
- `[요약]`, `[키워드]`, `[감정]` 섹션 추출
- 키워드가 없으면 `extractKeywords()` 함수로 자동 추출
- `TrendAnalysis` 객체 반환

#### `analyzeTrendsBatch(newsMap)`
- 여러 키워드 배치 분석
- Promise.all로 병렬 처리

#### `testClaudeAPI()`
- API 연결 테스트 함수

**비용:**
- Input: $3.00 / 1M tokens
- Output: $15.00 / 1M tokens
- 분석 1회당: ~$0.023
- 월 예상 비용 (하루 1회): ~$0.70

### 9.6 Next.js API Routes

#### 1. `/api/news/search` (GET)
**`app/api/news/search/route.ts`**

파라미터:
- `query` (필수) - 검색 키워드
- `display` (선택, 기본 10) - 표시 개수 (최대 100)
- `start` (선택, 기본 1) - 시작 위치
- `sort` (선택, 기본 date) - 정렬 방식

응답: `NewsSearchResult`

#### 2. `/api/trends/analyze` (POST)
**`app/api/trends/analyze/route.ts`**

Body:
- `keyword` (필수) - 분석 키워드
- `newsCount` (선택, 기본 10) - 분석할 뉴스 개수

프로세스:
1. Naver News API로 최신 뉴스 수집
2. Claude API로 트렌드 분석
3. `TrendAnalysis` 반환

응답: `TrendAnalysis`

### 9.7 트렌드 대시보드 UI

#### 컴포넌트 구조

1. **TrendAnalysisCard** (`components/trends/TrendAnalysisCard.tsx`)
   - AI 분석 결과 카드
   - 감정 분석 배지 (긍정/중립/부정)
   - AI 요약 텍스트
   - 핵심 키워드 태그
   - 메타 정보 (뉴스 개수, 분석 시각)

2. **NewsListCard** (`components/trends/NewsListCard.tsx`)
   - 관련 뉴스 목록
   - 제목 + 외부 링크
   - 요약 (2줄 제한)
   - 발행 시각 (상대 시간)

3. **트렌드 페이지** (`app/(dashboard)/trends/page.tsx`)
   - 키워드 입력 폼
   - 추천 키워드 버튼 (건강식품, 비건, 단백질 등)
   - 분석 시작 버튼 (로딩 상태 표시)
   - 2열 그리드 레이아웃:
     - 좌측 (2/3): TrendAnalysisCard
     - 우측 (1/3): NewsListCard
   - 초기 상태 및 사용 방법 안내

### 9.8 발생한 오류 및 해결

#### 오류: Date 타입 변환 에러

**문제:**
```
TypeError: date.getTime is not a function
```

**원인:**
- API 응답이 JSON으로 직렬화되면서 Date 객체가 문자열로 변환됨
- `getRelativeTime(date)` 함수가 Date 객체만 받도록 되어 있음

**해결:**
```typescript
// Before
export function getRelativeTime(date: Date): string {
  const diffMs = now.getTime() - date.getTime();
}

// After
export function getRelativeTime(date: Date | string): string {
  const targetDate = typeof date === 'string' ? new Date(date) : date;
  const diffMs = now.getTime() - targetDate.getTime();
}
```

동일하게 `formatNewsDate()` 함수도 수정

### 9.9 테스트 스크립트

**`test-news-api.js` 생성**

기능:
- 뉴스 검색 API 테스트
- 트렌드 분석 API 테스트
- axios 사용

실행:
```bash
node test-news-api.js
```

### 9.10 Sprint 2-A 완료

✅ **완성된 기능:**
- Naver News API 연동 (뉴스 검색)
- Claude API 트렌드 분석 (AI 요약, 키워드 추출, 감정 분석)
- Next.js API Routes (서버사이드 API)
- 트렌드 대시보드 UI (키워드 입력 → 분석 → 결과 표시)
- 날짜 타입 변환 이슈 해결

**사용 예시:**
1. `/trends` 페이지 접속
2. 키워드 입력 (예: "건강식품")
3. "분석 시작" 클릭
4. 약 10-15초 대기
5. AI 트렌드 요약 + 핵심 키워드 + 관련 뉴스 확인

---

## 📊 현재 완성도 (업데이트)

### ✅ Sprint 1-A: 식품 검색 기능 (완료)
- [x] API 클라이언트 및 타입 정의
- [x] 검색 폼 컴포넌트
- [x] 필터 패널 (영양성분 범위)
- [x] 검색 결과 표시 (정렬, 카드 뷰)
- [x] 깨진 문자 감지 및 경고
- [x] 페이지네이션
- [x] 검색 기록 (LocalStorage)
- [x] 즐겨찾기 (LocalStorage)

### ✅ Sprint 1-B: 영양성분 대시보드 (완료)
- [x] Zustand 상태 관리
- [x] 식품 선택 시스템 (최대 3개)
- [x] 플로팅 버튼 UI
- [x] 레이더 차트 (권장섭취량 대비)
- [x] 막대 그래프 (절대값 비교)
- [x] 비교 패널
- [x] CSV/Excel 다운로드

### ✅ Sprint 2-A: 뉴스 크롤러 및 AI 트렌드 분석 (완료)
- [x] Naver News API 연동
- [x] Claude API 트렌드 분석 (AI 요약, 키워드, 감정)
- [x] Next.js API Routes (뉴스 검색, 트렌드 분석)
- [x] 트렌드 대시보드 UI
- [x] 날짜 타입 변환 이슈 해결

### 🚀 Sprint 2-B: 이메일 구독 시스템 (다음 단계)
- [ ] SQLite + Prisma 데이터베이스 설계
- [ ] 구독자 관리 API (구독/해지)
- [ ] 구독/해지 UI
- [ ] Nodemailer 이메일 발송
- [ ] HTML 이메일 템플릿
- [ ] 크롤링 스케줄러 (node-cron)

---

## 📁 프로젝트 구조 (최신)

```
nutritrend-dashboard/
├── app/
│   ├── (dashboard)/
│   │   ├── page.tsx                     # ✅ 검색 페이지 (메인)
│   │   ├── nutrition/
│   │   │   └── page.tsx                 # ✅ 영양 분석 페이지
│   │   ├── trends/
│   │   │   └── page.tsx                 # ✅ 트렌드 페이지
│   │   └── layout.tsx                   # ✅ 대시보드 레이아웃
│   ├── api/
│   │   ├── food/
│   │   │   └── search/
│   │   │       └── route.ts             # ✅ 식품 검색 API
│   │   ├── news/
│   │   │   └── search/
│   │   │       └── route.ts             # ✅ 뉴스 검색 API
│   │   ├── trends/
│   │   │   └── analyze/
│   │   │       └── route.ts             # ✅ 트렌드 분석 API
│   │   ├── crawl/                       # ⏳ 크롤링 API (예정)
│   │   └── email/                       # ⏳ 이메일 API (예정)
│   ├── globals.css
│   ├── layout.tsx
│   └── favicon.ico
├── components/
│   ├── ui/                              # ✅ shadcn/ui 컴포넌트
│   ├── search/
│   │   ├── SearchForm.tsx               # ✅ 검색 폼
│   │   ├── FilterPanel.tsx              # ✅ 필터 패널
│   │   ├── SearchResults.tsx            # ✅ 검색 결과
│   │   ├── SearchHistory.tsx            # ✅ 검색 기록
│   │   └── FavoritesList.tsx            # ✅ 즐겨찾기 목록
│   ├── nutrition/
│   │   ├── NutritionRadarChart.tsx      # ✅ 레이더 차트
│   │   ├── NutritionBarChart.tsx        # ✅ 막대 그래프
│   │   └── ComparePanel.tsx             # ✅ 비교 패널
│   └── trends/
│       ├── TrendAnalysisCard.tsx        # ✅ AI 분석 카드
│       └── NewsListCard.tsx             # ✅ 뉴스 목록
├── lib/
│   ├── api/
│   │   ├── food-api.ts                  # ✅ 식품 API 클라이언트
│   │   ├── news-api.ts                  # ✅ 뉴스 API 클라이언트
│   │   └── claude-api.ts                # ✅ Claude AI 클라이언트
│   ├── utils/
│   │   ├── food-converter.ts            # ✅ 데이터 변환
│   │   ├── text-utils.ts                # ✅ 텍스트 유틸리티
│   │   ├── news-utils.ts                # ✅ 뉴스 유틸리티
│   │   ├── export-utils.ts              # ✅ CSV/Excel 변환
│   │   └── utils.ts                     # ✅ shadcn 유틸
│   ├── constants/
│   │   └── nutrition.ts                 # ✅ 영양 상수
│   ├── hooks/
│   │   ├── use-search-history.ts        # ✅ 검색 기록 훅
│   │   └── use-favorites.ts             # ✅ 즐겨찾기 훅
│   └── store/
│       └── food-store.ts                # ✅ Zustand 스토어
├── types/
│   ├── food.ts                          # ✅ 식품 타입
│   ├── nutrition.ts                     # ✅ 영양성분 타입
│   └── news.ts                          # ✅ 뉴스 타입
├── crawler/                             # ⏳ Python 크롤러 (예정)
├── venv/                                # Python 가상환경
├── .env.local                           # 환경변수
├── test-news-api.js                     # ✅ 뉴스 API 테스트 스크립트
├── DEVELOPMENT_LOG.md                   # 개발 로그 (이 파일)
└── package.json
```

---

## 🎓 배운 점 (업데이트)

### 11. **API 응답 타입 변환**
- JSON 직렬화 시 Date 객체가 문자열로 변환됨
- 유틸리티 함수는 Date | string 모두 처리 가능하도록 설계
- typeof 연산자로 런타임 타입 체크

### 12. **AI API 프롬프트 엔지니어링**
- 명확한 형식 지정으로 파싱 용이하게
- 섹션 구분자 ([요약], [키워드], [감정]) 사용
- Fallback 로직 구현 (파싱 실패 시 자동 키워드 추출)

### 13. **배치 API 처리**
- Promise.all로 병렬 처리
- 여러 키워드 동시 검색 및 분석
- 성능 최적화

### 14. **비용 관리**
- Claude API 사용량 계산
- 분석 1회당 비용 추정
- 월 예상 비용 산출

---

## 💡 참고 자료 (업데이트)

- [식품의약품안전처 API](https://www.data.go.kr/data/15127578/openapi.do)
- [네이버 검색 API](https://developers.naver.com/docs/serviceapi/search/news/news.md)
- [Anthropic Claude API](https://docs.anthropic.com/claude/reference/getting-started-with-the-api)
- [Next.js 공식 문서](https://nextjs.org/docs)
- [shadcn/ui](https://ui.shadcn.com/)
- [Recharts](https://recharts.org/)
- [Zustand](https://github.com/pmndrs/zustand)
- [SheetJS (xlsx)](https://docs.sheetjs.com/)

---

**마지막 업데이트:** 2026-03-01 11:30
**작성:** Claude Code with User
**현재 단계:** Sprint 2-A 완료, Sprint 2-B 준비
