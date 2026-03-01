'use client';

import { useState, FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Search } from 'lucide-react';

export interface SearchFormProps {
  onSearch: (keyword: string) => void;
  loading?: boolean;
  initialValue?: string;
}

export function SearchForm({ onSearch, loading = false, initialValue = '' }: SearchFormProps) {
  const [keyword, setKeyword] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // 유효성 검사
    if (!keyword.trim()) {
      setError('검색어를 입력해주세요');
      return;
    }

    setError(null);
    onSearch(keyword.trim());
  };

  const handleInputChange = (value: string) => {
    setKeyword(value);
    if (error) {
      setError(null);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="search-input" className="text-sm font-medium">
          식품명 검색
        </Label>
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Input
              id="search-input"
              type="text"
              value={keyword}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder="예: 닭가슴살, 사과, 우유"
              disabled={loading}
              className={error ? 'border-red-500' : ''}
              autoComplete="off"
            />
            {error && (
              <p className="text-sm text-red-500 mt-1">
                {error}
              </p>
            )}
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="px-6"
          >
            {loading ? (
              <>
                <span className="animate-spin mr-2">⏳</span>
                검색 중...
              </>
            ) : (
              <>
                <Search className="w-4 h-4 mr-2" />
                검색
              </>
            )}
          </Button>
        </div>
      </div>
      <p className="text-xs text-gray-500">
        27만개 이상의 식품 데이터베이스에서 검색합니다
      </p>
    </form>
  );
}
