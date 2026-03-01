/**
 * 즐겨찾기 관리 훅
 * LocalStorage를 사용하여 즐겨찾는 식품 저장/조회
 */

import { useState, useEffect } from 'react';
import type { FoodItem } from '@/types/food';

const STORAGE_KEY = 'nutritrend_favorites';
const MAX_FAVORITES = 20;

export function useFavorites() {
  const [favorites, setFavorites] = useState<FoodItem[]>([]);
  const [mounted, setMounted] = useState(false);

  // 컴포넌트 마운트 시 LocalStorage에서 즐겨찾기 로드
  useEffect(() => {
    setMounted(true);
    loadFavorites();
  }, []);

  // LocalStorage에서 즐겨찾기 로드
  const loadFavorites = () => {
    if (typeof window === 'undefined') return;

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: FoodItem[] = JSON.parse(stored);
        setFavorites(parsed);
      }
    } catch (error) {
      console.error('Failed to load favorites:', error);
      setFavorites([]);
    }
  };

  // LocalStorage에 즐겨찾기 저장
  const saveFavorites = (items: FoodItem[]) => {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      setFavorites(items);
    } catch (error) {
      console.error('Failed to save favorites:', error);
    }
  };

  // 즐겨찾기에 추가
  const addFavorite = (food: FoodItem) => {
    // 이미 즐겨찾기에 있는지 확인
    if (favorites.some((f) => f.foodCode === food.foodCode)) {
      return;
    }

    // 최대 개수 확인
    if (favorites.length >= MAX_FAVORITES) {
      alert(`최대 ${MAX_FAVORITES}개까지만 즐겨찾기에 추가할 수 있습니다`);
      return;
    }

    // 최신 항목을 맨 앞에 추가
    const updated = [food, ...favorites];
    saveFavorites(updated);
  };

  // 즐겨찾기에서 제거
  const removeFavorite = (foodCode: string) => {
    const updated = favorites.filter((f) => f.foodCode !== foodCode);
    saveFavorites(updated);
  };

  // 즐겨찾기 여부 확인
  const isFavorite = (foodCode: string): boolean => {
    return favorites.some((f) => f.foodCode === foodCode);
  };

  // 즐겨찾기 토글
  const toggleFavorite = (food: FoodItem) => {
    if (isFavorite(food.foodCode)) {
      removeFavorite(food.foodCode);
    } else {
      addFavorite(food);
    }
  };

  // 전체 즐겨찾기 삭제
  const clearFavorites = () => {
    saveFavorites([]);
  };

  // 추가 가능 여부
  const canAddMore = (): boolean => {
    return favorites.length < MAX_FAVORITES;
  };

  return {
    favorites,
    addFavorite,
    removeFavorite,
    isFavorite,
    toggleFavorite,
    clearFavorites,
    canAddMore,
    mounted,
  };
}
