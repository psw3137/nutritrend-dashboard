'use client';

import { useFoodStore } from '@/lib/store/food-store';
import { ComparePanel } from '@/components/nutrition/ComparePanel';
import { NutritionRadarChart } from '@/components/nutrition/NutritionRadarChart';
import { NutritionBarChart } from '@/components/nutrition/NutritionBarChart';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Search, Download, FileSpreadsheet, FileText } from 'lucide-react';
import { downloadCSV, downloadExcel, generateFilename } from '@/lib/utils/export-utils';

export default function NutritionPage() {
  const { selectedFoods, removeFood, clearFoods } = useFoodStore();

  // CSV 다운로드 핸들러
  const handleDownloadCSV = () => {
    if (selectedFoods.length === 0) {
      alert('다운로드할 식품이 없습니다');
      return;
    }
    const filename = generateFilename('nutrition_comparison', 'csv');
    downloadCSV(selectedFoods, filename);
  };

  // Excel 다운로드 핸들러
  const handleDownloadExcel = () => {
    if (selectedFoods.length === 0) {
      alert('다운로드할 식품이 없습니다');
      return;
    }
    const filename = generateFilename('nutrition_comparison', 'xlsx');
    downloadExcel(selectedFoods, filename);
  };

  return (
    <div className="space-y-8">
      {/* 페이지 헤더 */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          영양성분 대시보드
        </h1>
        <p className="text-gray-600">
          선택한 식품들의 영양성분을 비교하고 분석하세요
        </p>
      </div>

      {/* 다운로드 버튼 (식품이 있을 때) */}
      {selectedFoods.length > 0 && (
        <div className="flex justify-center gap-3">
          <Button
            variant="outline"
            size="default"
            onClick={handleDownloadCSV}
            className="gap-2"
          >
            <FileText className="w-4 h-4" />
            CSV 다운로드
          </Button>
          <Button
            variant="outline"
            size="default"
            onClick={handleDownloadExcel}
            className="gap-2"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Excel 다운로드
          </Button>
        </div>
      )}

      {/* 검색 페이지로 이동 버튼 (식품이 없을 때) */}
      {selectedFoods.length === 0 && (
        <div className="text-center">
          <Link href="/">
            <Button size="lg">
              <Search className="w-5 h-5 mr-2" />
              식품 검색하러 가기
            </Button>
          </Link>
        </div>
      )}

      {/* 비교 패널 */}
      <ComparePanel
        foods={selectedFoods}
        onRemove={removeFood}
        onClearAll={clearFoods}
      />

      {/* 차트 섹션 */}
      {selectedFoods.length > 0 && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 레이더 차트 */}
            <NutritionRadarChart foods={selectedFoods} />

            {/* 막대 그래프 */}
            <NutritionBarChart foods={selectedFoods} />
          </div>

          {/* 안내 */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2">
              💡 차트 보는 법
            </h3>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• <strong>레이더 차트</strong>: 1일 권장섭취량 대비 영양소 비율을 시각화합니다</li>
              <li>• <strong>막대 그래프</strong>: 각 식품의 주요 영양소 함량을 직접 비교합니다</li>
              <li>• 100%는 1일 권장섭취량을 의미합니다</li>
              <li>• 최대 3개까지 식품을 동시에 비교할 수 있습니다</li>
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
