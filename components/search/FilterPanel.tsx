'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Filter, X } from 'lucide-react';

export interface NutritionFilter {
  proteinMin?: number;
  proteinMax?: number;
  fatMin?: number;
  fatMax?: number;
  carbohydrateMin?: number;
  carbohydrateMax?: number;
  sodiumMin?: number;
  sodiumMax?: number;
  caloriesMin?: number;
  caloriesMax?: number;
}

export interface FilterPanelProps {
  onFilterChange: (filter: NutritionFilter) => void;
  disabled?: boolean;
  initialFilter?: NutritionFilter;
}

export function FilterPanel({ onFilterChange, disabled = false, initialFilter = {} }: FilterPanelProps) {
  const [filter, setFilter] = useState<NutritionFilter>(initialFilter);

  const handleInputChange = (field: keyof NutritionFilter, value: string) => {
    const numValue = value === '' ? undefined : parseFloat(value);
    setFilter((prev) => ({
      ...prev,
      [field]: numValue,
    }));
  };

  const handleApplyFilter = () => {
    onFilterChange(filter);
  };

  const handleResetFilter = () => {
    const emptyFilter: NutritionFilter = {};
    setFilter(emptyFilter);
    onFilterChange(emptyFilter);
  };

  const hasActiveFilter = Object.values(filter).some((val) => val !== undefined);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-600" />
          <h3 className="text-lg font-bold text-gray-900">영양성분 필터</h3>
        </div>
        {hasActiveFilter && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleResetFilter}
            disabled={disabled}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-4 h-4 mr-1" />
            초기화
          </Button>
        )}
      </div>

      <Accordion type="single" collapsible defaultValue="nutrients">
        <AccordionItem value="nutrients">
          <AccordionTrigger>영양성분 범위 설정</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-4 pt-2">
              {/* 열량 */}
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  열량 (kcal)
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    placeholder="최소"
                    value={filter.caloriesMin ?? ''}
                    onChange={(e) => handleInputChange('caloriesMin', e.target.value)}
                    disabled={disabled}
                    min="0"
                  />
                  <Input
                    type="number"
                    placeholder="최대"
                    value={filter.caloriesMax ?? ''}
                    onChange={(e) => handleInputChange('caloriesMax', e.target.value)}
                    disabled={disabled}
                    min="0"
                  />
                </div>
              </div>

              {/* 단백질 */}
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  단백질 (g)
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    placeholder="최소"
                    value={filter.proteinMin ?? ''}
                    onChange={(e) => handleInputChange('proteinMin', e.target.value)}
                    disabled={disabled}
                    min="0"
                    step="0.1"
                  />
                  <Input
                    type="number"
                    placeholder="최대"
                    value={filter.proteinMax ?? ''}
                    onChange={(e) => handleInputChange('proteinMax', e.target.value)}
                    disabled={disabled}
                    min="0"
                    step="0.1"
                  />
                </div>
              </div>

              {/* 지방 */}
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  지방 (g)
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    placeholder="최소"
                    value={filter.fatMin ?? ''}
                    onChange={(e) => handleInputChange('fatMin', e.target.value)}
                    disabled={disabled}
                    min="0"
                    step="0.1"
                  />
                  <Input
                    type="number"
                    placeholder="최대"
                    value={filter.fatMax ?? ''}
                    onChange={(e) => handleInputChange('fatMax', e.target.value)}
                    disabled={disabled}
                    min="0"
                    step="0.1"
                  />
                </div>
              </div>

              {/* 탄수화물 */}
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  탄수화물 (g)
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    placeholder="최소"
                    value={filter.carbohydrateMin ?? ''}
                    onChange={(e) => handleInputChange('carbohydrateMin', e.target.value)}
                    disabled={disabled}
                    min="0"
                    step="0.1"
                  />
                  <Input
                    type="number"
                    placeholder="최대"
                    value={filter.carbohydrateMax ?? ''}
                    onChange={(e) => handleInputChange('carbohydrateMax', e.target.value)}
                    disabled={disabled}
                    min="0"
                    step="0.1"
                  />
                </div>
              </div>

              {/* 나트륨 */}
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  나트륨 (mg)
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    placeholder="최소"
                    value={filter.sodiumMin ?? ''}
                    onChange={(e) => handleInputChange('sodiumMin', e.target.value)}
                    disabled={disabled}
                    min="0"
                  />
                  <Input
                    type="number"
                    placeholder="최대"
                    value={filter.sodiumMax ?? ''}
                    onChange={(e) => handleInputChange('sodiumMax', e.target.value)}
                    disabled={disabled}
                    min="0"
                  />
                </div>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* 적용 버튼 */}
      <div className="mt-4">
        <Button
          onClick={handleApplyFilter}
          disabled={disabled}
          className="w-full"
        >
          <Filter className="w-4 h-4 mr-2" />
          필터 적용
        </Button>
      </div>

      {/* 안내 메시지 */}
      <p className="text-xs text-gray-500 mt-3 text-center">
        범위를 설정하지 않으면 모든 값이 포함됩니다
      </p>
    </div>
  );
}
