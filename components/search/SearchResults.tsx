'use client';

import { FoodItem } from '@/types/food';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatTextWithWarning } from '@/lib/utils/text-utils';
import { useFavorites } from '@/lib/hooks/use-favorites';
import { AlertCircle, Star } from 'lucide-react';

export interface SearchResultsProps {
  foods: FoodItem[];
  totalCount: number;
  loading?: boolean;
  sortBy?: 'calories' | 'protein' | 'fat' | 'carbohydrate' | 'sodium';
  onSortChange?: (sortBy: string) => void;
  onFoodSelect?: (food: FoodItem) => void;
}

export function SearchResults({
  foods,
  totalCount,
  loading = false,
  sortBy = 'calories',
  onSortChange,
  onFoodSelect,
}: SearchResultsProps) {
  const { isFavorite, toggleFavorite } = useFavorites();

  // 로딩 스켈레톤
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <Skeleton className="h-8 w-48 mb-4" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border border-gray-200 rounded-lg p-4">
              <Skeleton className="h-6 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2 mb-3" />
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[1, 2, 3, 4, 5].map((j) => (
                  <Skeleton key={j} className="h-16 w-full" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 빈 상태
  if (!loading && foods.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-12 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          검색 결과가 없습니다
        </h3>
        <p className="text-gray-500">
          다른 검색어를 입력하거나 필터를 조정해보세요
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            검색 결과: {totalCount.toLocaleString()}개
          </h2>
          <p className="text-sm text-gray-500">
            {foods.length}개 표시 중
          </p>
        </div>

        {/* 정렬 */}
        {onSortChange && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">정렬:</span>
            <Select value={sortBy} onValueChange={onSortChange}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="calories">열량순</SelectItem>
                <SelectItem value="protein">단백질순</SelectItem>
                <SelectItem value="fat">지방순</SelectItem>
                <SelectItem value="carbohydrate">탄수화물순</SelectItem>
                <SelectItem value="sodium">나트륨순</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {/* 검색 결과 카드 */}
      <div className="space-y-4">
        {foods.map((food, index) => (
          <div
            key={food.foodCode}
            className={`border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow ${
              onFoodSelect ? 'cursor-pointer hover:border-blue-300' : ''
            }`}
            onClick={() => onFoodSelect?.(food)}
          >
            {/* 식품 정보 */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-lg text-gray-900">
                    {index + 1}. {(() => {
                      const { text, hasBroken } = formatTextWithWarning(food.foodName);
                      return hasBroken ? text : food.foodName;
                    })()}
                  </h3>
                  {formatTextWithWarning(food.foodName).hasBroken && (
                    <span
                      className="text-yellow-600 flex items-center gap-1"
                      title="일부 글자가 올바르게 표시되지 않을 수 있습니다 (API 데이터 인코딩 문제)"
                    >
                      <AlertCircle className="w-4 h-4" />
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500">
                  {food.foodCategory} | {food.servingSize}
                </p>
              </div>

              {/* 즐겨찾기 버튼 */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavorite(food);
                }}
                className={`p-2 rounded-full transition-colors ${
                  isFavorite(food.foodCode)
                    ? 'text-yellow-500 hover:text-yellow-600 bg-yellow-50'
                    : 'text-gray-400 hover:text-yellow-500 hover:bg-yellow-50'
                }`}
                title={isFavorite(food.foodCode) ? '즐겨찾기 해제' : '즐겨찾기 추가'}
              >
                <Star
                  className="w-5 h-5"
                  fill={isFavorite(food.foodCode) ? 'currentColor' : 'none'}
                />
              </button>
            </div>

            {/* 영양성분 카드 */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {/* 열량 */}
              <div className="bg-orange-50 px-3 py-2 rounded">
                <p className="text-xs text-gray-600">열량</p>
                <p className="text-lg font-bold text-orange-600">
                  {food.calories?.toFixed(0) || '-'}
                  <span className="text-xs ml-1">kcal</span>
                </p>
              </div>

              {/* 단백질 */}
              <div className="bg-red-50 px-3 py-2 rounded">
                <p className="text-xs text-gray-600">단백질</p>
                <p className="text-lg font-bold text-red-600">
                  {food.protein?.toFixed(1) || '-'}
                  <span className="text-xs ml-1">g</span>
                </p>
              </div>

              {/* 지방 */}
              <div className="bg-yellow-50 px-3 py-2 rounded">
                <p className="text-xs text-gray-600">지방</p>
                <p className="text-lg font-bold text-yellow-600">
                  {food.fat?.toFixed(1) || '-'}
                  <span className="text-xs ml-1">g</span>
                </p>
              </div>

              {/* 탄수화물 */}
              <div className="bg-green-50 px-3 py-2 rounded">
                <p className="text-xs text-gray-600">탄수화물</p>
                <p className="text-lg font-bold text-green-600">
                  {food.carbohydrate?.toFixed(1) || '-'}
                  <span className="text-xs ml-1">g</span>
                </p>
              </div>

              {/* 나트륨 */}
              <div className="bg-blue-50 px-3 py-2 rounded">
                <p className="text-xs text-gray-600">나트륨</p>
                <p className="text-lg font-bold text-blue-600">
                  {food.sodium?.toFixed(0) || '-'}
                  <span className="text-xs ml-1">mg</span>
                </p>
              </div>
            </div>

            {/* 추가 정보 */}
            {food.dataSource && (
              <p className="text-xs text-gray-400 mt-2">
                출처: {food.dataSource}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
