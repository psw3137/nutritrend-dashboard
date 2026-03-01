'use client';

import { FoodItem } from '@/types/food';
import { COMPARISON_COLORS } from '@/lib/constants/nutrition';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface NutritionBarChartProps {
  foods: FoodItem[];
}

export function NutritionBarChart({ foods }: NutritionBarChartProps) {
  if (foods.length === 0) {
    return null;
  }

  // 차트 데이터 준비
  const nutrients = [
    { key: 'calories', label: '열량(kcal)' },
    { key: 'protein', label: '단백질(g)' },
    { key: 'fat', label: '지방(g)' },
    { key: 'carbohydrate', label: '탄수화물(g)' },
    { key: 'sodium', label: '나트륨(mg)' },
  ];

  const chartData = nutrients.map((nutrient) => {
    const dataPoint: any = {
      nutrient: nutrient.label,
    };

    foods.forEach((food, index) => {
      dataPoint[`food${index}`] = (food as any)[nutrient.key] ?? 0;
    });

    return dataPoint;
  });

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          영양성분 비교 그래프
        </h2>
        <p className="text-sm text-gray-500">
          주요 영양소 함량 비교
        </p>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="nutrient" />
          <YAxis />
          <Tooltip />
          <Legend />

          {foods.map((food, index) => (
            <Bar
              key={food.foodCode}
              name={food.foodName}
              dataKey={`food${index}`}
              fill={COMPARISON_COLORS[index]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
