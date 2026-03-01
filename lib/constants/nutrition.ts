/**
 * 영양성분 관련 상수 정의
 */

import { DailyNutritionReference, HealthGoalRecommendation } from '@/types/nutrition';

// 1일 영양성분 권장섭취량 (성인 기준, 2000kcal 기준)
export const DAILY_NUTRITION_REFERENCE: DailyNutritionReference = {
  // 3대 영양소
  calories: 2000,           // kcal
  carbohydrate: 324,        // g (총열량의 55-65%)
  protein: 55,              // g (총열량의 7-20%)
  fat: 54,                  // g (총열량의 15-30%)

  // 지방 세부
  saturatedFat: 15,         // g (총열량의 7% 이하)
  transFat: 2.2,            // g (총열량의 1% 이하)
  cholesterol: 300,         // mg

  // 탄수화물 세부
  sodium: 2000,             // mg (WHO 권장)
  dietaryFiber: 25,         // g

  // 비타민
  vitaminA: 700,            // μg RAE
  vitaminB1: 1.2,           // mg (티아민)
  vitaminB2: 1.4,           // mg (리보플라빈)
  vitaminB6: 1.5,           // mg
  vitaminB12: 2.4,          // μg
  vitaminC: 100,            // mg
  vitaminD: 10,             // μg
  vitaminE: 12,             // mg α-TE
  vitaminK: 70,             // μg
  niacin: 15,               // mg NE
  folate: 400,              // μg DFE

  // 무기질
  calcium: 700,             // mg
  phosphorus: 700,          // mg
  iron: 12,                 // mg (성인 여성 14mg, 남성 10mg)
  potassium: 3500,          // mg
  magnesium: 315,           // mg
  zinc: 10,                 // mg
};

// 영양소 단위
export const NUTRIENT_UNITS: Record<string, string> = {
  calories: 'kcal',
  carbohydrate: 'g',
  protein: 'g',
  fat: 'g',
  sugar: 'g',
  dietaryFiber: 'g',
  saturatedFat: 'g',
  transFat: 'g',
  monounsaturatedFat: 'g',
  polyunsaturatedFat: 'g',
  cholesterol: 'mg',
  sodium: 'mg',
  potassium: 'mg',
  calcium: 'mg',
  phosphorus: 'mg',
  iron: 'mg',
  magnesium: 'mg',
  zinc: 'mg',
  vitaminA: 'μg RAE',
  vitaminB1: 'mg',
  vitaminB2: 'mg',
  vitaminB6: 'mg',
  vitaminB12: 'μg',
  vitaminC: 'mg',
  vitaminD: 'μg',
  vitaminE: 'mg',
  vitaminK: 'μg',
  niacin: 'mg',
  folate: 'μg',
};

// 영양소 한글 라벨
export const NUTRIENT_LABELS: Record<string, string> = {
  calories: '열량',
  carbohydrate: '탄수화물',
  protein: '단백질',
  fat: '지방',
  sugar: '당류',
  dietaryFiber: '식이섬유',
  saturatedFat: '포화지방',
  transFat: '트랜스지방',
  monounsaturatedFat: '단일불포화지방',
  polyunsaturatedFat: '다불포화지방',
  cholesterol: '콜레스테롤',
  sodium: '나트륨',
  potassium: '칼륨',
  calcium: '칼슘',
  phosphorus: '인',
  iron: '철',
  magnesium: '마그네슘',
  zinc: '아연',
  vitaminA: '비타민 A',
  vitaminB1: '비타민 B1',
  vitaminB2: '비타민 B2',
  vitaminB6: '비타민 B6',
  vitaminB12: '비타민 B12',
  vitaminC: '비타민 C',
  vitaminD: '비타민 D',
  vitaminE: '비타민 E',
  vitaminK: '비타민 K',
  niacin: '나이아신',
  folate: '엽산',
};

// 6대 영양소 (거대영양소)
export const MACRO_NUTRIENTS = [
  'carbohydrate',
  'protein',
  'fat',
  'vitamin',
  'mineral',
  'water',
] as const;

export const MACRO_NUTRIENTS_LABELS = {
  carbohydrate: '탄수화물',
  protein: '단백질',
  fat: '지방',
  vitamin: '비타민',
  mineral: '무기질',
  water: '수분',
};

// 주요 비타민 목록
export const VITAMINS = [
  'vitaminA',
  'vitaminB1',
  'vitaminB2',
  'vitaminB6',
  'vitaminB12',
  'vitaminC',
  'vitaminD',
  'vitaminE',
  'vitaminK',
  'niacin',
  'folate',
] as const;

// 주요 무기질 목록
export const MINERALS = [
  'calcium',
  'phosphorus',
  'iron',
  'sodium',
  'potassium',
  'magnesium',
  'zinc',
] as const;

// 식품군별 색상 (차트 표시용)
export const FOOD_GROUP_COLORS: Record<string, string> = {
  '곡류': '#F59E0B',
  '감자류': '#D97706',
  '당류': '#FDE047',
  '채소류': '#84CC16',
  '버섯류': '#22C55E',
  '과일류': '#10B981',
  '육류': '#8B5CF6',
  '난류': '#EC4899',
  '어류': '#EF4444',
  '해조류': '#FBBF24',
  '우유류': '#3B82F6',
  '유제품': '#06B6D4',
  '음료': '#F3F4F6',
  '주류': '#FCD34D',
  '조미료': '#60A5FA',
  '가공식품': '#9CA3AF',
  '기타': '#6B7280',
};

// 건강 목표별 권장 범위
export const HEALTH_GOAL_RECOMMENDATIONS: Record<string, HealthGoalRecommendation> = {
  weight_loss: {
    goal: 'weight_loss',
    targetNutrients: {
      increase: ['protein', 'dietaryFiber', 'water'],
      decrease: ['calories', 'carbohydrate', 'fat', 'sugar', 'sodium'],
    },
    idealRange: {
      calories: { min: 1200, max: 1800, unit: 'kcal' },
      protein: { min: 60, max: 100, unit: 'g' },
      carbohydrate: { min: 100, max: 200, unit: 'g' },
      fat: { min: 30, max: 50, unit: 'g' },
    },
  },
  muscle_gain: {
    goal: 'muscle_gain',
    targetNutrients: {
      increase: ['protein', 'carbohydrate', 'calories'],
      decrease: ['fat', 'sugar', 'sodium'],
    },
    idealRange: {
      calories: { min: 2500, max: 3500, unit: 'kcal' },
      protein: { min: 100, max: 200, unit: 'g' },
      carbohydrate: { min: 300, max: 500, unit: 'g' },
      fat: { min: 50, max: 80, unit: 'g' },
    },
  },
  heart_health: {
    goal: 'heart_health',
    targetNutrients: {
      increase: ['dietaryFiber', 'potassium', 'magnesium'],
      decrease: ['sodium', 'saturatedFat', 'transFat', 'cholesterol'],
    },
    idealRange: {
      sodium: { min: 0, max: 1500, unit: 'mg' },
      saturatedFat: { min: 0, max: 10, unit: 'g' },
      cholesterol: { min: 0, max: 200, unit: 'mg' },
      dietaryFiber: { min: 30, max: 50, unit: 'g' },
    },
  },
  diabetes_management: {
    goal: 'diabetes_management',
    targetNutrients: {
      increase: ['dietaryFiber', 'protein'],
      decrease: ['sugar', 'carbohydrate', 'saturatedFat'],
    },
    idealRange: {
      sugar: { min: 0, max: 25, unit: 'g' },
      carbohydrate: { min: 150, max: 250, unit: 'g' },
      dietaryFiber: { min: 30, max: 50, unit: 'g' },
    },
  },
  high_protein: {
    goal: 'high_protein',
    targetNutrients: {
      increase: ['protein'],
      decrease: ['carbohydrate', 'fat'],
    },
    idealRange: {
      protein: { min: 80, max: 150, unit: 'g' },
      carbohydrate: { min: 50, max: 150, unit: 'g' },
      fat: { min: 40, max: 60, unit: 'g' },
    },
  },
  low_sodium: {
    goal: 'low_sodium',
    targetNutrients: {
      increase: ['potassium', 'water'],
      decrease: ['sodium'],
    },
    idealRange: {
      sodium: { min: 0, max: 1500, unit: 'mg' },
      potassium: { min: 3500, max: 5000, unit: 'mg' },
    },
  },
  balanced: {
    goal: 'balanced',
    targetNutrients: {
      increase: ['dietaryFiber', 'vitaminC', 'calcium'],
      decrease: ['sodium', 'saturatedFat', 'sugar'],
    },
    idealRange: {
      calories: { min: 1800, max: 2200, unit: 'kcal' },
      protein: { min: 50, max: 70, unit: 'g' },
      carbohydrate: { min: 250, max: 350, unit: 'g' },
      fat: { min: 40, max: 65, unit: 'g' },
    },
  },
};

// 영양소 수준 기준치 (1일 권장섭취량 대비 %)
export const NUTRIENT_LEVEL_THRESHOLDS = {
  very_low: { min: 0, max: 20 },
  low: { min: 20, max: 50 },
  normal: { min: 50, max: 100 },
  high: { min: 100, max: 150 },
  very_high: { min: 150, max: Infinity },
};

// 차트 색상 팔레트
export const CHART_COLORS = {
  primary: '#3B82F6',       // Blue
  secondary: '#10B981',     // Green
  warning: '#F59E0B',       // Amber
  danger: '#EF4444',        // Red
  info: '#06B6D4',          // Cyan
  success: '#22C55E',       // Green
  purple: '#8B5CF6',        // Purple
  pink: '#EC4899',          // Pink
};

// 비교 차트 색상 (최대 3개 식품)
export const COMPARISON_COLORS = [
  '#3B82F6',  // Blue
  '#10B981',  // Green
  '#F59E0B',  // Amber
];
