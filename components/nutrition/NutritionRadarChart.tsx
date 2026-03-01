'use client';

import { FoodItem } from '@/types/food';
import { DAILY_NUTRITION_REFERENCE, COMPARISON_COLORS } from '@/lib/constants/nutrition';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface NutritionRadarChartProps {
  foods: FoodItem[];
}

// 레이더 차트에 표시할 6가지 주요 영양소
const RADAR_NUTRIENTS = [
  { key: 'protein', label: '단백질', reference: DAILY_NUTRITION_REFERENCE.protein },
  { key: 'carbohydrate', label: '탄수화물', reference: DAILY_NUTRITION_REFERENCE.carbohydrate },
  { key: 'fat', label: '지방', reference: DAILY_NUTRITION_REFERENCE.fat },
  { key: 'sodium', label: '나트륨', reference: DAILY_NUTRITION_REFERENCE.sodium },
  { key: 'calcium', label: '칼슘', reference: DAILY_NUTRITION_REFERENCE.calcium },
  { key: 'iron', label: '철분', reference: DAILY_NUTRITION_REFERENCE.iron },
] as const;

export function NutritionRadarChart({ foods }: NutritionRadarChartProps) {
  if (foods.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-12 text-center">
        <div className="text-6xl mb-4">📊</div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          영양성분 분석이 없습니다
        </h3>
        <p className="text-gray-500">
          검색 페이지에서 식품을 선택하면 영양성분 비교 차트가 표시됩니다
        </p>
      </div>
    );
  }

  // 차트 데이터 준비: 1일 권장섭취량 대비 비율(%)
  const chartData = RADAR_NUTRIENTS.map((nutrient) => {
    const dataPoint: any = {
      nutrient: nutrient.label,
    };

    foods.forEach((food, index) => {
      const value = (food as any)[nutrient.key] ?? 0;
      const percentage = (value / nutrient.reference) * 100;
      dataPoint[`food${index}`] = Math.round(percentage);
    });

    return dataPoint;
  });

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          영양성분 레이더 차트
        </h2>
        <p className="text-sm text-gray-500">
          1일 권장섭취량 대비 비율 (%)
        </p>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <RadarChart data={chartData}>
          <PolarGrid />
          <PolarAngleAxis dataKey="nutrient" />
          <PolarRadiusAxis angle={90} domain={[0, 150]} />

          {foods.map((food, index) => (
            <Radar
              key={food.foodCode}
              name={food.foodName}
              dataKey={`food${index}`}
              stroke={COMPARISON_COLORS[index]}
              fill={COMPARISON_COLORS[index]}
              fillOpacity={0.3}
            />
          ))}

          <Legend />
          <Tooltip formatter={(value: number) => `${value}%`} />
        </RadarChart>
      </ResponsiveContainer>

      <div className="mt-4 text-xs text-gray-500 text-center">
        100% = 1일 권장섭취량 기준
      </div>
    </div>
  );
}
