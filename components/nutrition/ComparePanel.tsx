'use client';

import { FoodItem } from '@/types/food';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { COMPARISON_COLORS } from '@/lib/constants/nutrition';

interface ComparePanelProps {
  foods: FoodItem[];
  onRemove: (foodCode: string) => void;
  onClearAll: () => void;
}

export function ComparePanel({ foods, onRemove, onClearAll }: ComparePanelProps) {
  if (foods.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8 text-center">
        <div className="text-6xl mb-4">🍽️</div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          비교할 식품을 선택하세요
        </h3>
        <p className="text-gray-500">
          검색 페이지에서 식품을 클릭하여 최대 3개까지 비교할 수 있습니다
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">
            선택된 식품 ({foods.length}/3)
          </h2>
          <p className="text-sm text-gray-500">
            식품을 클릭하여 제거하거나 전체 초기화할 수 있습니다
          </p>
        </div>
        {foods.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={onClearAll}
          >
            전체 초기화
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {foods.map((food, index) => (
          <div
            key={food.foodCode}
            className="border-2 rounded-lg p-4 relative"
            style={{ borderColor: COMPARISON_COLORS[index] }}
          >
            {/* 제거 버튼 */}
            <button
              onClick={() => onRemove(food.foodCode)}
              className="absolute top-2 right-2 p-1 hover:bg-gray-100 rounded-full transition-colors"
              title="제거"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>

            {/* 식품 정보 */}
            <div className="pr-6">
              <div
                className="w-3 h-3 rounded-full mb-2"
                style={{ backgroundColor: COMPARISON_COLORS[index] }}
              />
              <h3 className="font-bold text-gray-900 mb-1">
                {food.foodName}
              </h3>
              <p className="text-xs text-gray-500 mb-3">
                {food.foodCategory}
              </p>

              {/* 영양성분 */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">열량</span>
                  <span className="font-semibold">{food.calories?.toFixed(0) || '-'} kcal</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">단백질</span>
                  <span className="font-semibold">{food.protein?.toFixed(1) || '-'} g</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">지방</span>
                  <span className="font-semibold">{food.fat?.toFixed(1) || '-'} g</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">탄수화물</span>
                  <span className="font-semibold">{food.carbohydrate?.toFixed(1) || '-'} g</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">나트륨</span>
                  <span className="font-semibold">{food.sodium?.toFixed(0) || '-'} mg</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 안내 메시지 */}
      {foods.length < 3 && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-700">
            {3 - foods.length}개 더 선택할 수 있습니다
          </p>
        </div>
      )}
    </div>
  );
}
