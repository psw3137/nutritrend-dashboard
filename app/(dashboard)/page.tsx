'use client';

import { useState, useEffect, useMemo } from 'react';
import { SearchForm } from '@/components/search/SearchForm';
import { SearchResults } from '@/components/search/SearchResults';
import { SearchHistory } from '@/components/search/SearchHistory';
import { FavoritesList } from '@/components/search/FavoritesList';
import { FilterPanel, NutritionFilter } from '@/components/search/FilterPanel';
import { useFoodStore } from '@/lib/store/food-store';
import { useSearchHistory } from '@/lib/hooks/use-search-history';
import { Button } from '@/components/ui/button';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from '@/components/ui/pagination';
import Link from 'next/link';
import { BarChart3, X } from 'lucide-react';
import type { FoodItem, FoodSearchResult } from '@/types/food';

export default function SearchPage() {
  const [mounted, setMounted] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [filter, setFilter] = useState<NutritionFilter>({});
  const [sortBy, setSortBy] = useState<'calories' | 'protein' | 'fat' | 'carbohydrate' | 'sodium'>('calories');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20); // 페이지당 아이템 수

  // Zustand store
  const { selectedFoods, addFood, removeFood, isSelected, canAddMore } = useFoodStore();

  // 검색 기록
  const { addSearch } = useSearchHistory();

  useEffect(() => {
    setMounted(true);
  }, []);

  // 검색 핸들러
  const handleSearch = async (searchKeyword: string, page: number = 1) => {
    setKeyword(searchKeyword);
    setCurrentPage(page);
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/food/search?foodName=${encodeURIComponent(searchKeyword)}&numOfRows=${itemsPerPage}&pageNo=${page}`
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '검색 중 오류가 발생했습니다');
      }

      const result: FoodSearchResult = await response.json();

      setFoods(result.items);
      setTotalCount(result.totalCount);
      setError(null);

      // 검색 기록에 추가 (첫 페이지 검색일 때만)
      if (page === 1) {
        addSearch(searchKeyword);
      }
    } catch (err: any) {
      setError(err.message || '검색 중 오류가 발생했습니다');
      setFoods([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  // 페이지 변경 핸들러
  const handlePageChange = (page: number) => {
    if (keyword) {
      handleSearch(keyword, page);
      // 페이지 최상단으로 스크롤
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // 필터 적용 핸들러
  const handleFilterChange = (newFilter: NutritionFilter) => {
    setFilter(newFilter);
  };

  // 정렬 핸들러
  const handleSortChange = (newSortBy: string) => {
    setSortBy(newSortBy as typeof sortBy);
  };

  // 식품 선택 핸들러
  const handleFoodSelect = (food: FoodItem) => {
    if (isSelected(food.foodCode)) {
      return; // 이미 선택된 식품은 무시
    }

    if (!canAddMore()) {
      alert('최대 3개까지만 선택할 수 있습니다');
      return;
    }

    addFood(food);
  };

  // 필터링 및 정렬된 결과
  const filteredAndSortedFoods = useMemo(() => {
    let result = [...foods];

    // 필터 적용
    if (Object.keys(filter).length > 0) {
      result = result.filter((food) => {
        // 열량 필터
        if (filter.caloriesMin !== undefined && (food.calories ?? 0) < filter.caloriesMin) return false;
        if (filter.caloriesMax !== undefined && (food.calories ?? 0) > filter.caloriesMax) return false;

        // 단백질 필터
        if (filter.proteinMin !== undefined && (food.protein ?? 0) < filter.proteinMin) return false;
        if (filter.proteinMax !== undefined && (food.protein ?? 0) > filter.proteinMax) return false;

        // 지방 필터
        if (filter.fatMin !== undefined && (food.fat ?? 0) < filter.fatMin) return false;
        if (filter.fatMax !== undefined && (food.fat ?? 0) > filter.fatMax) return false;

        // 탄수화물 필터
        if (filter.carbohydrateMin !== undefined && (food.carbohydrate ?? 0) < filter.carbohydrateMin) return false;
        if (filter.carbohydrateMax !== undefined && (food.carbohydrate ?? 0) > filter.carbohydrateMax) return false;

        // 나트륨 필터
        if (filter.sodiumMin !== undefined && (food.sodium ?? 0) < filter.sodiumMin) return false;
        if (filter.sodiumMax !== undefined && (food.sodium ?? 0) > filter.sodiumMax) return false;

        return true;
      });
    }

    // 정렬 적용
    result.sort((a, b) => {
      const aValue = a[sortBy] ?? 0;
      const bValue = b[sortBy] ?? 0;
      return bValue - aValue; // 내림차순
    });

    return result;
  }, [foods, filter, sortBy]);

  if (!mounted) {
    return null;
  }

  return (
    <div className="space-y-8 relative">
      {/* 페이지 헤더 */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          식품 영양성분 검색
        </h1>
        <p className="text-gray-600">
          27만개 이상의 식품 데이터베이스에서 영양성분을 검색하고 비교하세요
        </p>
      </div>

      {/* 검색 기록 */}
      <SearchHistory onSearch={(keyword) => handleSearch(keyword, 1)} />

      {/* 즐겨찾기 */}
      <FavoritesList onFoodSelect={handleFoodSelect} />

      {/* 선택된 식품 플로팅 버튼 */}
      {selectedFoods.length > 0 && (
        <div className="fixed bottom-8 right-8 z-50">
          <div className="flex flex-col items-end gap-2">
            {/* 선택된 식품 이름 목록 */}
            <div className="bg-white px-3 py-2 rounded-lg shadow-md border border-gray-200 max-w-xs">
              <p className="text-xs font-semibold text-gray-700 mb-1">선택된 식품:</p>
              <div className="space-y-1">
                {selectedFoods.map((food, index) => (
                  <div
                    key={food.foodCode}
                    className="flex items-center justify-between gap-2 group"
                  >
                    <p className="text-xs text-gray-600 truncate flex-1">
                      {index + 1}. {food.foodName}
                    </p>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeFood(food.foodCode);
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 hover:bg-gray-100 rounded"
                      title="제거"
                    >
                      <X className="w-3 h-3 text-gray-500 hover:text-red-500" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 분석하기 버튼 */}
            <Link href="/nutrition">
              <Button size="lg" className="shadow-lg">
                <BarChart3 className="w-5 h-5 mr-2" />
                {selectedFoods.length}개 식품 분석하기
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* 검색 폼 */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <SearchForm
          onSearch={handleSearch}
          loading={loading}
          initialValue={keyword}
        />
      </div>

      {/* 레이아웃: 필터 패널 + 검색 결과 */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* 필터 패널 (왼쪽) */}
        <div className="lg:col-span-1">
          <FilterPanel
            onFilterChange={handleFilterChange}
            disabled={loading || foods.length === 0}
            initialFilter={filter}
          />

          {/* 필터 적용 결과 안내 */}
          {Object.keys(filter).length > 0 && filteredAndSortedFoods.length !== foods.length && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-700">
                필터 적용: {foods.length}개 중 {filteredAndSortedFoods.length}개 표시
              </p>
            </div>
          )}
        </div>

        {/* 검색 결과 (오른쪽) */}
        <div className="lg:col-span-3">
          {/* 에러 메시지 */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              ⚠️ {error}
            </div>
          )}

          {/* 검색 결과 또는 초기 상태 */}
          {keyword && (
            <>
              <SearchResults
                foods={filteredAndSortedFoods}
                totalCount={totalCount}
                loading={loading}
                sortBy={sortBy}
                onSortChange={handleSortChange}
                onFoodSelect={handleFoodSelect}
              />

              {/* 페이지네이션 */}
              {!loading && totalCount > itemsPerPage && (
                <div className="mt-6">
                  <Pagination>
                    <PaginationContent>
                      {/* Previous 버튼 */}
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                          className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                        />
                      </PaginationItem>

                      {/* 페이지 번호 */}
                      {(() => {
                        const totalPages = Math.ceil(totalCount / itemsPerPage);
                        const pageNumbers = [];
                        const maxVisiblePages = 5;

                        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
                        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

                        if (endPage - startPage < maxVisiblePages - 1) {
                          startPage = Math.max(1, endPage - maxVisiblePages + 1);
                        }

                        // 첫 페이지
                        if (startPage > 1) {
                          pageNumbers.push(
                            <PaginationItem key={1}>
                              <PaginationLink
                                onClick={() => handlePageChange(1)}
                                isActive={currentPage === 1}
                                className="cursor-pointer"
                              >
                                1
                              </PaginationLink>
                            </PaginationItem>
                          );

                          if (startPage > 2) {
                            pageNumbers.push(
                              <PaginationItem key="ellipsis-start">
                                <PaginationEllipsis />
                              </PaginationItem>
                            );
                          }
                        }

                        // 중간 페이지들
                        for (let i = startPage; i <= endPage; i++) {
                          pageNumbers.push(
                            <PaginationItem key={i}>
                              <PaginationLink
                                onClick={() => handlePageChange(i)}
                                isActive={currentPage === i}
                                className="cursor-pointer"
                              >
                                {i}
                              </PaginationLink>
                            </PaginationItem>
                          );
                        }

                        // 마지막 페이지
                        if (endPage < totalPages) {
                          if (endPage < totalPages - 1) {
                            pageNumbers.push(
                              <PaginationItem key="ellipsis-end">
                                <PaginationEllipsis />
                              </PaginationItem>
                            );
                          }

                          pageNumbers.push(
                            <PaginationItem key={totalPages}>
                              <PaginationLink
                                onClick={() => handlePageChange(totalPages)}
                                isActive={currentPage === totalPages}
                                className="cursor-pointer"
                              >
                                {totalPages}
                              </PaginationLink>
                            </PaginationItem>
                          );
                        }

                        return pageNumbers;
                      })()}

                      {/* Next 버튼 */}
                      <PaginationItem>
                        <PaginationNext
                          onClick={() => {
                            const totalPages = Math.ceil(totalCount / itemsPerPage);
                            currentPage < totalPages && handlePageChange(currentPage + 1);
                          }}
                          className={
                            currentPage >= Math.ceil(totalCount / itemsPerPage)
                              ? 'pointer-events-none opacity-50'
                              : 'cursor-pointer'
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>

                  {/* 페이지 정보 */}
                  <p className="text-center text-sm text-gray-500 mt-4">
                    {currentPage} / {Math.ceil(totalCount / itemsPerPage)} 페이지 (전체 {totalCount.toLocaleString()}개)
                  </p>
                </div>
              )}
            </>
          )}

          {/* 초기 상태 (검색 전) */}
          {!keyword && !loading && (
            <div className="bg-white rounded-lg shadow-lg p-12 text-center">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                검색어를 입력하세요
              </h3>
              <p className="text-gray-500">
                식품명을 입력하고 검색 버튼을 눌러보세요
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <button
                  onClick={() => handleSearch('닭가슴살')}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-700 transition-colors"
                >
                  닭가슴살
                </button>
                <button
                  onClick={() => handleSearch('사과')}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-700 transition-colors"
                >
                  사과
                </button>
                <button
                  onClick={() => handleSearch('우유')}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-700 transition-colors"
                >
                  우유
                </button>
                <button
                  onClick={() => handleSearch('샐러드')}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-700 transition-colors"
                >
                  샐러드
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
