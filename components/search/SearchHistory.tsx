'use client';

import { useSearchHistory } from '@/lib/hooks/use-search-history';
import { Clock, X, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface SearchHistoryProps {
  onSearch: (keyword: string) => void;
}

export function SearchHistory({ onSearch }: SearchHistoryProps) {
  const { history, removeSearch, clearHistory, mounted } = useSearchHistory();

  // SSR 중에는 렌더링하지 않음
  if (!mounted) {
    return null;
  }

  // 기록이 없으면 표시하지 않음
  if (history.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-gray-500" />
          <h3 className="text-sm font-semibold text-gray-700">최근 검색</h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={clearHistory}
          className="h-7 text-xs text-gray-500 hover:text-red-500"
        >
          <Trash2 className="w-3 h-3 mr-1" />
          전체 삭제
        </Button>
      </div>

      {/* 검색 기록 목록 */}
      <div className="flex flex-wrap gap-2">
        {history.map((item) => (
          <div
            key={item.keyword + item.timestamp}
            className="group flex items-center gap-1 px-3 py-1.5 bg-gray-50 hover:bg-blue-50 rounded-full border border-gray-200 hover:border-blue-300 transition-colors"
          >
            <button
              onClick={() => onSearch(item.keyword)}
              className="text-sm text-gray-700 hover:text-blue-600 transition-colors"
            >
              {item.keyword}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                removeSearch(item.keyword);
              }}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 hover:bg-white rounded-full"
              title="삭제"
            >
              <X className="w-3 h-3 text-gray-400 hover:text-red-500" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
