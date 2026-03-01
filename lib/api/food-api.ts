/**
 * 식품의약품안전처 API 클라이언트
 * 공공데이터포털 식품영양성분 DB API 연동
 */

import axios, { AxiosInstance } from 'axios';
import type {
  FoodItem,
  FoodItemRaw,
  FoodSearchFilter,
  FoodSearchResult,
  FoodApiResponse,
  FoodApiError,
} from '@/types/food';
import { convertFoodItems, convertFoodItem } from '@/lib/utils/food-converter';

// API 기본 설정
const API_BASE_URL =
  process.env.FOOD_SAFETY_API_URL ||
  'https://apis.data.go.kr/1471000/FoodNtrCpntDbInfo02/getFoodNtrCpntDbInq02';
const API_KEY = process.env.FOOD_SAFETY_API_KEY || '';

// Axios 인스턴스 생성
const foodApiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  // UTF-8 응답 강제
  responseType: 'json',
  // 쿼리 파라미터 인코딩 설정
  paramsSerializer: {
    encode: (param) => encodeURIComponent(param),
  },
});

/**
 * API 에러 핸들러
 */
function handleApiError(error: any): FoodApiError {
  if (error.response) {
    // 서버 응답이 있는 경우
    return {
      code: error.response.status.toString(),
      message: error.response.data?.header?.resultMsg || '서버 오류가 발생했습니다.',
      details: JSON.stringify(error.response.data),
    };
  } else if (error.request) {
    // 요청은 보냈지만 응답이 없는 경우
    return {
      code: 'NETWORK_ERROR',
      message: '네트워크 오류가 발생했습니다. 인터넷 연결을 확인해주세요.',
    };
  } else {
    // 요청 설정 중 오류
    return {
      code: 'UNKNOWN_ERROR',
      message: error.message || '알 수 없는 오류가 발생했습니다.',
    };
  }
}

/**
 * 식품 검색 (다중 조건)
 * @param filter 검색 필터
 * @returns 검색 결과
 */
export async function searchFoods(
  filter: FoodSearchFilter = {}
): Promise<FoodSearchResult> {
  try {
    const params: Record<string, any> = {
      serviceKey: API_KEY,
      pageNo: filter.pageNo || 1,
      numOfRows: filter.numOfRows || 10,
      type: 'json',
    };

    // 식품명 검색
    if (filter.foodName) {
      params.FOOD_NM_KR = filter.foodName;
    }

    const response = await foodApiClient.get('', { params });

    // API 응답 파싱
    const apiResponse: FoodApiResponse<FoodItemRaw> = response.data;

    if (apiResponse.header.resultCode !== '00') {
      throw new Error(apiResponse.header.resultMsg);
    }

    const { items, totalCount, pageNo, numOfRows } = apiResponse.body;

    // Raw 응답을 사용하기 쉬운 형태로 변환
    let convertedItems = convertFoodItems(items);

    // 클라이언트 사이드 필터링 (영양성분 범위)
    if (filter.calorieMin !== undefined || filter.calorieMax !== undefined) {
      convertedItems = convertedItems.filter((item) => {
        const calories = item.calories || 0;
        const min = filter.calorieMin ?? 0;
        const max = filter.calorieMax ?? Infinity;
        return calories >= min && calories <= max;
      });
    }

    if (filter.proteinMin !== undefined || filter.proteinMax !== undefined) {
      convertedItems = convertedItems.filter((item) => {
        const protein = item.protein || 0;
        const min = filter.proteinMin ?? 0;
        const max = filter.proteinMax ?? Infinity;
        return protein >= min && protein <= max;
      });
    }

    if (filter.fatMin !== undefined || filter.fatMax !== undefined) {
      convertedItems = convertedItems.filter((item) => {
        const fat = item.fat || 0;
        const min = filter.fatMin ?? 0;
        const max = filter.fatMax ?? Infinity;
        return fat >= min && fat <= max;
      });
    }

    if (
      filter.carbohydrateMin !== undefined ||
      filter.carbohydrateMax !== undefined
    ) {
      convertedItems = convertedItems.filter((item) => {
        const carbs = item.carbohydrate || 0;
        const min = filter.carbohydrateMin ?? 0;
        const max = filter.carbohydrateMax ?? Infinity;
        return carbs >= min && carbs <= max;
      });
    }

    if (filter.sodiumMin !== undefined || filter.sodiumMax !== undefined) {
      convertedItems = convertedItems.filter((item) => {
        const sodium = item.sodium || 0;
        const min = filter.sodiumMin ?? 0;
        const max = filter.sodiumMax ?? Infinity;
        return sodium >= min && sodium <= max;
      });
    }

    const totalPages = Math.ceil(totalCount / numOfRows);

    return {
      items: convertedItems,
      totalCount,
      currentPage: pageNo,
      totalPages,
      hasNextPage: pageNo < totalPages,
      hasPrevPage: pageNo > 1,
    };
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * 식품 코드로 상세 정보 조회
 * @param foodCode 식품 코드
 * @returns 식품 상세 정보
 */
export async function getFoodByCode(
  foodCode: string
): Promise<FoodItem | null> {
  try {
    const params = {
      serviceKey: API_KEY,
      FOOD_CD: foodCode,
      type: 'json',
      numOfRows: 1,
    };

    const response = await foodApiClient.get('', { params });
    const apiResponse: FoodApiResponse<FoodItemRaw> = response.data;

    if (apiResponse.header.resultCode !== '00') {
      throw new Error(apiResponse.header.resultMsg);
    }

    const items = apiResponse.body.items;
    if (items.length === 0) {
      return null;
    }

    return convertFoodItem(items[0]);
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * 여러 식품 코드로 정보 조회 (비교용)
 * @param foodCodes 식품 코드 배열 (최대 3개 권장)
 * @returns 식품 정보 배열
 */
export async function getFoodsByCodes(
  foodCodes: string[]
): Promise<FoodItem[]> {
  try {
    const promises = foodCodes.map((code) => getFoodByCode(code));
    const results = await Promise.all(promises);
    return results.filter((item): item is FoodItem => item !== null);
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * 식품군 목록 조회
 * @returns 식품군 배열
 */
export async function getFoodCategories(): Promise<string[]> {
  // 실제 API에는 식품군 목록 조회 엔드포인트가 없으므로 하드코딩
  return [
    '밥류',
    '죽류',
    '빵류',
    '면류',
    '국류',
    '찌개류',
    '탕류',
    '전골류',
    '찜류',
    '구이류',
    '전•적류',
    '볶음류',
    '조림류',
    '김치류',
    '나물•무침류',
    '장아찌류',
    '장류',
    '음료류',
    '후식류',
    '기타',
  ];
}

/**
 * 인기 검색어 기반 식품 조회
 * @param keyword 검색 키워드
 * @param limit 조회 개수
 * @returns 식품 배열
 */
export async function searchFoodsByKeyword(
  keyword: string,
  limit: number = 10
): Promise<FoodItem[]> {
  try {
    const result = await searchFoods({
      foodName: keyword,
      numOfRows: limit,
    });
    return result.items;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * 고단백 식품 조회
 * @param limit 조회 개수
 * @returns 고단백 식품 배열
 */
export async function getHighProteinFoods(
  limit: number = 10
): Promise<FoodItem[]> {
  try {
    const result = await searchFoods({
      numOfRows: 50,
      proteinMin: 10,
    });

    // 단백질 함량 순으로 정렬
    const sorted = result.items.sort(
      (a, b) => (b.protein || 0) - (a.protein || 0)
    );

    return sorted.slice(0, limit);
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * 저나트륨 식품 조회
 * @param limit 조회 개수
 * @returns 저나트륨 식품 배열
 */
export async function getLowSodiumFoods(
  limit: number = 10
): Promise<FoodItem[]> {
  try {
    const result = await searchFoods({
      numOfRows: 50,
      sodiumMax: 200,
    });

    // 나트륨 함량 순으로 정렬 (낮은 순)
    const sorted = result.items.sort(
      (a, b) => (a.sodium || 0) - (b.sodium || 0)
    );

    return sorted.slice(0, limit);
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * 저칼로리 식품 조회
 * @param limit 조회 개수
 * @returns 저칼로리 식품 배열
 */
export async function getLowCalorieFoods(
  limit: number = 10
): Promise<FoodItem[]> {
  try {
    const result = await searchFoods({
      numOfRows: 50,
      calorieMax: 100,
    });

    // 칼로리 순으로 정렬 (낮은 순)
    const sorted = result.items.sort(
      (a, b) => (a.calories || 0) - (b.calories || 0)
    );

    return sorted.slice(0, limit);
  } catch (error) {
    throw handleApiError(error);
  }
}
