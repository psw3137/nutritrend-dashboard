/**
 * 영양성분 관련 타입 정의
 */

// 6대 영양소
export interface MacroNutrients {
  carbohydrate: number;         // 탄수화물(g)
  protein: number;              // 단백질(g)
  fat: number;                  // 지방(g)
  vitamin: number;              // 비타민 종합 점수
  mineral: number;              // 무기질 종합 점수
  water: number;                // 수분(g)
}

// 영양성분 상세 정보
export interface NutritionDetail {
  // 기본 정보
  foodCode: string;
  foodName: string;
  servingSize?: number;         // 1회 제공량(g)
  
  // 3대 영양소
  calories: number;             // 열량(kcal)
  carbohydrate: number;         // 탄수화물(g)
  protein: number;              // 단백질(g)
  fat: number;                  // 지방(g)
  
  // 탄수화물 상세
  sugar?: number;               // 당류(g)
  dietaryFiber?: number;        // 식이섬유(g)
  
  // 지방 상세
  saturatedFat?: number;        // 포화지방산(g)
  transFat?: number;            // 트랜스지방산(g)
  monounsaturatedFat?: number;  // 단일불포화지방산(g)
  polyunsaturatedFat?: number;  // 다불포화지방산(g)
  cholesterol?: number;         // 콜레스테롤(mg)
  
  // 무기질
  sodium?: number;              // 나트륨(mg)
  potassium?: number;           // 칼륨(mg)
  calcium?: number;             // 칼슘(mg)
  phosphorus?: number;          // 인(mg)
  iron?: number;                // 철(mg)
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
  folate?: number;              // 엽산(μg DFE)
}

// 1일 영양성분 기준치 (2000kcal 기준)
export interface DailyNutritionReference {
  calories: number;             // 2000 kcal
  carbohydrate: number;         // 324g
  protein: number;              // 55g
  fat: number;                  // 54g
  saturatedFat: number;         // 15g
  transFat: number;             // 2.2g
  cholesterol: number;          // 300mg
  sodium: number;               // 2000mg
  dietaryFiber: number;         // 25g
  
  // 비타민
  vitaminA: number;             // 700μg RAE
  vitaminB1: number;            // 1.2mg
  vitaminB2: number;            // 1.4mg
  vitaminB6: number;            // 1.5mg
  vitaminB12: number;           // 2.4μg
  vitaminC: number;             // 100mg
  vitaminD: number;             // 10μg
  vitaminE: number;             // 12mg
  vitaminK: number;             // 70μg
  niacin: number;               // 15mg
  folate: number;               // 400μg
  
  // 무기질
  calcium: number;              // 700mg
  phosphorus: number;           // 700mg
  iron: number;                 // 12mg
  potassium: number;            // 3500mg
  magnesium: number;            // 315mg
  zinc: number;                 // 10mg
}

// 영양성분 비율 (%)
export interface NutritionPercentage {
  calories: number;
  carbohydrate: number;
  protein: number;
  fat: number;
  sodium: number;
  saturatedFat?: number;
  cholesterol?: number;
  dietaryFiber?: number;
}

// 영양 점수 평가
export interface NutritionScore {
  overall: number;              // 전체 점수 (0-100)
  macroBalance: number;         // 3대 영양소 균형 점수
  micronutrient: number;        // 미량영양소 점수
  healthRisk: number;           // 건강 위험도 (나트륨, 포화지방 등)
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
}

// 영양소 범위 등급
export type NutrientLevel = 'very_low' | 'low' | 'normal' | 'high' | 'very_high';

// 영양소 평가 결과
export interface NutrientEvaluation {
  nutrient: string;
  value: number;
  dailyPercentage: number;
  level: NutrientLevel;
  recommendation: string;
}

// 레이더 차트 데이터
export interface RadarChartData {
  subject: string;              // 영양소 이름
  value: number;                // 실제 값
  fullMark: number;             // 최대값 (100%)
  percentage: number;           // 백분율
}

// 막대 그래프 데이터
export interface BarChartData {
  name: string;                 // 식품명
  calories: number;
  protein: number;
  fat: number;
  carbohydrate: number;
  sodium?: number;
}

// 영양성분 비교 결과
export interface NutritionComparison {
  nutrients: string[];          // 비교할 영양소 목록
  foods: {
    name: string;
    values: number[];           // 각 영양소별 값
  }[];
  winner: {                     // 각 영양소별 최고 식품
    [nutrient: string]: string; // 식품명
  };
}

// 건강 목표별 추천
export type HealthGoal = 
  | 'weight_loss'               // 체중 감량
  | 'muscle_gain'               // 근육 증가
  | 'heart_health'              // 심혈관 건강
  | 'diabetes_management'       // 당뇨 관리
  | 'high_protein'              // 고단백
  | 'low_sodium'                // 저나트륨
  | 'balanced';                 // 균형잡힌 식단

export interface HealthGoalRecommendation {
  goal: HealthGoal;
  targetNutrients: {
    increase: string[];         // 늘려야 할 영양소
    decrease: string[];         // 줄여야 할 영양소
  };
  idealRange: {
    [nutrient: string]: {
      min: number;
      max: number;
      unit: string;
    };
  };
}
