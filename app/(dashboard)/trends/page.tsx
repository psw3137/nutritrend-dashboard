'use client';

import { useState } from 'react';
import { TrendAnalysisCard } from '@/components/trends/TrendAnalysisCard';
import { NewsListCard } from '@/components/trends/NewsListCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Search, Sparkles } from 'lucide-react';
import type { TrendAnalysis } from '@/types/news';

export default function TrendsPage() {
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<TrendAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 트렌드 분석 실행
  const handleAnalyze = async () => {
    if (!keyword.trim()) {
      alert('키워드를 입력해주세요');
      return;
    }

    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const response = await fetch('/api/trends/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          keyword: keyword.trim(),
          newsCount: 10,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '트렌드 분석 중 오류가 발생했습니다');
      }

      const data: TrendAnalysis = await response.json();
      setAnalysis(data);
    } catch (err: any) {
      setError(err.message || '트렌드 분석 중 오류가 발생했습니다');
    } finally {
      setLoading(false);
    }
  };

  // Enter 키 처리
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !loading) {
      handleAnalyze();
    }
  };

  // 예시 키워드 클릭
  const handleExampleClick = (exampleKeyword: string) => {
    setKeyword(exampleKeyword);
  };

  return (
    <div className="space-y-8">
      {/* 페이지 헤더 */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Sparkles className="w-8 h-8 text-purple-500" />
          <h1 className="text-3xl font-bold text-gray-900">AI 트렌드 분석</h1>
        </div>
        <p className="text-gray-600">
          Claude AI가 최신 뉴스를 분석하여 식품 트렌드를 요약합니다
        </p>
      </div>

      {/* 검색 입력 */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex gap-3">
          <Input
            type="text"
            placeholder="분석할 키워드 입력 (예: 건강식품, 비건, 단백질)"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
            className="flex-1"
          />
          <Button onClick={handleAnalyze} disabled={loading} size="lg">
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                분석 중...
              </>
            ) : (
              <>
                <Search className="w-5 h-5 mr-2" />
                분석 시작
              </>
            )}
          </Button>
        </div>

        {/* 예시 키워드 */}
        <div className="mt-4">
          <p className="text-sm text-gray-600 mb-2">추천 키워드:</p>
          <div className="flex flex-wrap gap-2">
            {['건강식품', '비건', '단백질', '다이어트 식품', '프로바이오틱스'].map(
              (example) => (
                <button
                  key={example}
                  onClick={() => handleExampleClick(example)}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-700 transition-colors"
                  disabled={loading}
                >
                  {example}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {/* 에러 메시지 */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          ⚠️ {error}
        </div>
      )}

      {/* 분석 결과 */}
      {analysis && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* AI 트렌드 분석 (2/3 너비) */}
          <div className="lg:col-span-2">
            <TrendAnalysisCard analysis={analysis} />
          </div>

          {/* 관련 뉴스 목록 (1/3 너비) */}
          <div className="lg:col-span-1">
            <NewsListCard newsItems={analysis.newsItems} keyword={analysis.keyword} />
          </div>
        </div>
      )}

      {/* 초기 상태 (분석 전) */}
      {!loading && !analysis && !error && (
        <div className="bg-white rounded-lg shadow-lg p-12 text-center">
          <div className="text-6xl mb-4">🤖</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            키워드를 입력하고 AI 분석을 시작하세요
          </h3>
          <p className="text-gray-500">
            Claude AI가 최신 뉴스 10개를 분석하여 트렌드를 요약합니다
          </p>
        </div>
      )}

      {/* 안내 */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">💡 사용 방법</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• 관심 있는 식품 관련 키워드를 입력하세요</li>
          <li>• AI가 최신 뉴스 10개를 자동으로 수집하고 분석합니다</li>
          <li>• 주요 트렌드, 핵심 키워드, 감정 분석 결과를 확인하세요</li>
          <li>• 분석 시간: 약 10-15초 소요</li>
        </ul>
      </div>
    </div>
  );
}
