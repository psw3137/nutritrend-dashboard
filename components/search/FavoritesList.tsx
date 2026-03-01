'use client';

import { useFavorites } from '@/lib/hooks/use-favorites';
import { Star, X, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { FoodItem } from '@/types/food';

export interface FavoritesListProps {
  onFoodSelect?: (food: FoodItem) => void;
}

export function FavoritesList({ onFoodSelect }: FavoritesListProps) {
  const { favorites, removeFavorite, clearFavorites, mounted } = useFavorites();

  // SSR 중에는 렌더링하지 않음
  if (!mounted) {
    return null;
  }

  // 즐겨찾기가 없으면 표시하지 않음
  if (favorites.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-yellow-500" fill="currentColor" />
          <h3 className="text-sm font-semibold text-gray-700">즐겨찾기</h3>
          <span className="text-xs text-gray-500">({favorites.length})</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={clearFavorites}
          className="h-7 text-xs text-gray-500 hover:text-red-500"
        >
          <Trash2 className="w-3 h-3 mr-1" />
          전체 삭제
        </Button>
      </div>

      {/* 즐겨찾기 목록 - 그리드 레이아웃 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {favorites.map((food) => (
          <div
            key={food.foodCode}
            className={`group relative border border-gray-200 rounded-lg p-3 hover:shadow-md transition-all ${
              onFoodSelect ? 'cursor-pointer hover:border-blue-300' : ''
            }`}
            onClick={() => onFoodSelect?.(food)}
          >
            {/* 삭제 버튼 */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                removeFavorite(food.foodCode);
              }}
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-gray-100 rounded-full"
              title="즐겨찾기 해제"
            >
              <X className="w-3 h-3 text-gray-500 hover:text-red-500" />
            </button>

            {/* 식품 정보 */}
            <div className="pr-6">
              <h4 className="font-semibold text-sm text-gray-900 mb-1 line-clamp-1">
                {food.foodName}
              </h4>
              <p className="text-xs text-gray-500 mb-2 line-clamp-1">
                {food.foodCategory}
              </p>

              {/* 주요 영양성분 (간단하게) */}
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                <div className="bg-orange-50 px-2 py-1 rounded">
                  <span className="text-gray-600">열량 </span>
                  <span className="font-semibold text-orange-600">
                    {food.calories?.toFixed(0) || '-'}
                  </span>
                  <span className="text-gray-500"> kcal</span>
                </div>
                <div className="bg-red-50 px-2 py-1 rounded">
                  <span className="text-gray-600">단백질 </span>
                  <span className="font-semibold text-red-600">
                    {food.protein?.toFixed(1) || '-'}
                  </span>
                  <span className="text-gray-500"> g</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
