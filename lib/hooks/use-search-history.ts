/**
 * 검색 기록 관리 훅
 * LocalStorage를 사용하여 최근 검색어 저장/조회
 */

import { useState, useEffect } from 'react';

const STORAGE_KEY = 'nutritrend_search_history';
const MAX_HISTORY_ITEMS = 10;

export interface SearchHistoryItem {
  keyword: string;
  timestamp: number;
}

export function useSearchHistory() {
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [mounted, setMounted] = useState(false);

  // 컴포넌트 마운트 시 LocalStorage에서 기록 로드
  useEffect(() => {
    setMounted(true);
    loadHistory();
  }, []);

  // LocalStorage에서 기록 로드
  const loadHistory = () => {
    if (typeof window === 'undefined') return;

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: SearchHistoryItem[] = JSON.parse(stored);
        setHistory(parsed);
      }
    } catch (error) {
      console.error('Failed to load search history:', error);
      setHistory([]);
    }
  };

  // LocalStorage에 기록 저장
  const saveHistory = (items: SearchHistoryItem[]) => {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      setHistory(items);
    } catch (error) {
      console.error('Failed to save search history:', error);
    }
  };

  // 새 검색어 추가
  const addSearch = (keyword: string) => {
    if (!keyword.trim()) return;

    const newItem: SearchHistoryItem = {
      keyword: keyword.trim(),
      timestamp: Date.now(),
    };

    // 중복 제거 (이미 있는 검색어는 최신으로 업데이트)
    const filtered = history.filter(
      (item) => item.keyword.toLowerCase() !== keyword.toLowerCase()
    );

    // 최신 항목을 맨 앞에 추가
    const updated = [newItem, ...filtered].slice(0, MAX_HISTORY_ITEMS);

    saveHistory(updated);
  };

  // 특정 검색어 삭제
  const removeSearch = (keyword: string) => {
    const updated = history.filter(
      (item) => item.keyword.toLowerCase() !== keyword.toLowerCase()
    );
    saveHistory(updated);
  };

  // 전체 기록 삭제
  const clearHistory = () => {
    saveHistory([]);
  };

  // 검색어 목록 반환 (최신순)
  const getKeywords = (): string[] => {
    return history.map((item) => item.keyword);
  };

  return {
    history,
    addSearch,
    removeSearch,
    clearHistory,
    getKeywords,
    mounted,
  };
}
