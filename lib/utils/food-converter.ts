/**
 * 식품 API Raw 응답을 사용하기 쉬운 형태로 변환
 */

import type { FoodItemRaw, FoodItem } from '@/types/food';

/**
 * 문자열을 숫자로 안전하게 변환
 * 빈 문자열이나 유효하지 않은 값은 undefined 반환
 */
function parseNumber(value?: string | null): number | undefined {
  if (!value || value === '' || value === 'null') {
    return undefined;
  }
  const num = parseFloat(value);
  return isNaN(num) ? undefined : num;
}

/**
 * Raw API 응답을 FoodItem으로 변환
 */
export function convertFoodItem(raw: FoodItemRaw): FoodItem {
  return {
    // 기본 정보
    foodCode: raw.FOOD_CD,
    foodName: raw.FOOD_NM_KR,
    dbGroup: raw.DB_GRP_NM,
    foodCategory: raw.FOOD_CAT1_NM,
    servingSize: raw.SERVING_SIZE,
    manufacturer: raw.MAKER_NM || undefined,

    // 영양성분 (AMT_NUM → 이름있는 필드로 변환)
    calories: parseNumber(raw.AMT_NUM1),
    water: parseNumber(raw.AMT_NUM2),
    protein: parseNumber(raw.AMT_NUM3),
    fat: parseNumber(raw.AMT_NUM4),
    ash: parseNumber(raw.AMT_NUM5),
    carbohydrate: parseNumber(raw.AMT_NUM6),
    sugar: parseNumber(raw.AMT_NUM7),
    dietaryFiber: parseNumber(raw.AMT_NUM8),

    // 무기질
    calcium: parseNumber(raw.AMT_NUM9),
    iron: parseNumber(raw.AMT_NUM10),
    phosphorus: parseNumber(raw.AMT_NUM11),
    potassium: parseNumber(raw.AMT_NUM12),
    sodium: parseNumber(raw.AMT_NUM13),
    magnesium: parseNumber(raw.AMT_NUM111),
    zinc: parseNumber(raw.AMT_NUM116),

    // 비타민
    vitaminA: parseNumber(raw.AMT_NUM14),
    vitaminB1: parseNumber(raw.AMT_NUM18),
    vitaminB2: parseNumber(raw.AMT_NUM19),
    vitaminB6: parseNumber(raw.AMT_NUM29),
    vitaminB12: parseNumber(raw.AMT_NUM30),
    vitaminC: parseNumber(raw.AMT_NUM21),
    vitaminD: parseNumber(raw.AMT_NUM22),
    vitaminE: parseNumber(raw.AMT_NUM36),
    vitaminK: parseNumber(raw.AMT_NUM48),
    niacin: parseNumber(raw.AMT_NUM20),
    folate: parseNumber(raw.AMT_NUM31),

    // 지방산
    saturatedFat: parseNumber(raw.AMT_NUM24),
    transFat: parseNumber(raw.AMT_NUM25),
    linoleicAcid: parseNumber(raw.AMT_NUM74),
    alphaLinolenicAcid: parseNumber(raw.AMT_NUM85),
    cholesterol: parseNumber(raw.AMT_NUM23),

    // 메타 정보
    researchDate: raw.RESEARCH_YMD,
    updateDate: raw.UPDATE_DATE,
    dataSource: raw.SUB_REF_NAME,
  };
}

/**
 * Raw API 응답 배열을 FoodItem 배열로 변환
 */
export function convertFoodItems(rawItems: FoodItemRaw[]): FoodItem[] {
  return rawItems.map(convertFoodItem);
}

/**
 * 영양성분 존재 여부 확인
 */
export function hasNutritionData(item: FoodItem): boolean {
  return !!(
    item.calories ||
    item.protein ||
    item.fat ||
    item.carbohydrate
  );
}

/**
 * 주요 영양소만 필터링 (데이터가 충분한 식품만)
 */
export function filterByNutritionData(items: FoodItem[]): FoodItem[] {
  return items.filter(hasNutritionData);
}
