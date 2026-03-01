/**
 * 식품의약품안전처 API 응답 타입 정의
 */

// API 응답 헤더
export interface FoodApiHeader {
  resultCode: string;
  resultMsg: string;
}

// API 응답 바디
export interface FoodApiBody<T> {
  pageNo: number;
  totalCount: number;
  numOfRows: number;
  items: T[];
}

// API 전체 응답 구조
export interface FoodApiResponse<T> {
  header: FoodApiHeader;
  body: FoodApiBody<T>;
}

// 실제 API 응답 식품 데이터 (Raw 형식)
export interface FoodItemRaw {
  NUM: string;
  FOOD_CD: string;              // 식품코드
  FOOD_NM_KR: string;           // 식품명(한글)
  DB_GRP_CM: string;            // 데이터베이스 그룹 코드
  DB_GRP_NM: string;            // 데이터베이스 그룹명
  DB_CLASS_CM: string;          // 품목대표/업소제품 코드
  DB_CLASS_NM: string;          // 품목대표/업소제품
  FOOD_OR_CD: string;           // 식품원산 코드
  FOOD_OR_NM: string;           // 식품원산명
  FOOD_CAT1_CD: string;         // 식품분류1 코드
  FOOD_CAT1_NM: string;         // 식품분류1명
  SERVING_SIZE: string;         // 1회 제공량

  // 영양성분 - AMT_NUM 형식 (100g당)
  AMT_NUM1?: string;            // 에너지(kcal)
  AMT_NUM2?: string;            // 수분(g)
  AMT_NUM3?: string;            // 단백질(g)
  AMT_NUM4?: string;            // 지방(g)
  AMT_NUM5?: string;            // 회분(g)
  AMT_NUM6?: string;            // 탄수화물(g)
  AMT_NUM7?: string;            // 당류(g)
  AMT_NUM8?: string;            // 식이섬유(g)
  AMT_NUM9?: string;            // 칼슘(mg)
  AMT_NUM10?: string;           // 철(mg)
  AMT_NUM11?: string;           // 인(mg)
  AMT_NUM12?: string;           // 칼륨(mg)
  AMT_NUM13?: string;           // 나트륨(mg)
  AMT_NUM14?: string;           // 비타민 A(μg RAE)
  AMT_NUM18?: string;           // 비타민 B1(mg)
  AMT_NUM19?: string;           // 비타민 B2(mg)
  AMT_NUM20?: string;           // 나이아신(mg)
  AMT_NUM21?: string;           // 비타민 C(mg)
  AMT_NUM22?: string;           // 비타민 D(μg)
  AMT_NUM23?: string;           // 콜레스테롤(mg)
  AMT_NUM24?: string;           // 포화지방산(g)
  AMT_NUM25?: string;           // 트랜스지방산(g)
  AMT_NUM29?: string;           // 비타민 B6(mg)
  AMT_NUM30?: string;           // 비타민 B12(μg)
  AMT_NUM31?: string;           // 엽산(DFE)(μg)
  AMT_NUM36?: string;           // 비타민 E(mg α-TE)
  AMT_NUM48?: string;           // 비타민 K(μg)
  AMT_NUM74?: string;           // 리놀레산(g)
  AMT_NUM85?: string;           // 알파 리놀렌산(g)
  AMT_NUM111?: string;          // 마그네슘(mg)
  AMT_NUM116?: string;          // 아연(mg)

  // 기타 메타데이터
  MAKER_NM?: string | null;     // 제조사명
  RESEARCH_YMD?: string;        // 조사연월일
  UPDATE_DATE?: string;         // 업데이트 일자
  CRT_MTH_NM?: string;          // 생성방법명
  SUB_REF_NAME?: string;        // 자료출처명
}

// 변환된 식품 정보 (사용하기 쉬운 형식)
export interface FoodItem {
  // 기본 정보
  foodCode: string;
  foodName: string;
  dbGroup: string;
  foodCategory: string;
  servingSize: string;
  manufacturer?: string;

  // 영양성분 (100g당, number 타입으로 변환)
  calories?: number;            // 열량(kcal)
  water?: number;               // 수분(g)
  protein?: number;             // 단백질(g)
  fat?: number;                 // 지방(g)
  ash?: number;                 // 회분(g)
  carbohydrate?: number;        // 탄수화물(g)
  sugar?: number;               // 당류(g)
  dietaryFiber?: number;        // 식이섬유(g)

  // 무기질
  calcium?: number;             // 칼슘(mg)
  iron?: number;                // 철(mg)
  phosphorus?: number;          // 인(mg)
  potassium?: number;           // 칼륨(mg)
  sodium?: number;              // 나트륨(mg)
  magnesium?: number;           // 마그네슘(mg)
  zinc?: number;                // 아연(mg)

  // 비타민
  vitaminA?: number;            // 비타민 A(μg RAE)
  vitaminB1?: number;           // 비타민 B1(mg)
  vitaminB2?: number;           // 비타민 B2(mg)
  vitaminB6?: number;           // 비타민 B6(mg)
  vitaminB12?: number;          // 비타민 B12(μg)
  vitaminC?: number;            // 비타민 C(mg)
  vitaminD?: number;            // 비타민 D(μg)
  vitaminE?: number;            // 비타민 E(mg)
  vitaminK?: number;            // 비타민 K(μg)
  niacin?: number;              // 나이아신(mg)
  folate?: number;              // 엽산(μg)

  // 지방산
  saturatedFat?: number;        // 포화지방산(g)
  transFat?: number;            // 트랜스지방산(g)
  linoleicAcid?: number;        // 리놀레산(g)
  alphaLinolenicAcid?: number;  // 알파 리놀렌산(g)
  cholesterol?: number;         // 콜레스테롤(mg)

  // 메타 정보
  researchDate?: string;
  updateDate?: string;
  dataSource?: string;
}

// 검색 필터 옵션
export interface FoodSearchFilter {
  foodName?: string;            // 식품명 검색
  manufactureName?: string;     // 제조사명 검색
  foodGroup?: string;           // 식품군
  pageNo?: number;              // 페이지 번호
  numOfRows?: number;           // 페이지당 결과 수
  
  // 영양성분 범위 필터
  calorieMin?: number;          // 최소 열량
  calorieMax?: number;          // 최대 열량
  proteinMin?: number;          // 최소 단백질
  proteinMax?: number;          // 최대 단백질
  fatMin?: number;              // 최소 지방
  fatMax?: number;              // 최대 지방
  carbohydrateMin?: number;     // 최소 탄수화물
  carbohydrateMax?: number;     // 최대 탄수화물
  sodiumMin?: number;           // 최소 나트륨
  sodiumMax?: number;           // 최대 나트륨
}

// 검색 결과 페이지네이션
export interface FoodSearchResult {
  items: FoodItem[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

// 식품 비교 데이터
export interface FoodComparisonData {
  foods: FoodItem[];
  maxCount: number;             // 최대 비교 가능 개수 (기본 3개)
}

// 식품군 타입
export type FoodGroupType = 
  | '곡류'
  | '감자 및 전분류'
  | '당류'
  | '두류'
  | '종실류'
  | '채소류'
  | '버섯류'
  | '과일류'
  | '육류'
  | '난류'
  | '어패류'
  | '해조류'
  | '유류'
  | '유지류'
  | '음료류'
  | '조미료류'
  | '기타';

// API 에러 타입
export interface FoodApiError {
  code: string;
  message: string;
  details?: string;
}
