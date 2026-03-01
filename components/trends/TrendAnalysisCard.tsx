'use client';

import type { TrendAnalysis } from '@/types/news';
import { Sparkles, TrendingUp, Calendar, Hash } from 'lucide-react';
import { getRelativeTime } from '@/lib/utils/news-utils';

export interface TrendAnalysisCardProps {
  analysis: TrendAnalysis;
}

export function TrendAnalysisCard({ analysis }: TrendAnalysisCardProps) {
  const sentimentColors = {
    positive: 'bg-green-100 text-green-800 border-green-300',
    neutral: 'bg-gray-100 text-gray-800 border-gray-300',
    negative: 'bg-red-100 text-red-800 border-red-300',
  };

  const sentimentLabels = {
    positive: '긍정적',
    neutral: '중립적',
    negative: '부정적',
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow">
      {/* 헤더 */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-500" />
          <h3 className="text-lg font-bold text-gray-900">{analysis.keyword}</h3>
        </div>
        {analysis.sentiment && (
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${
              sentimentColors[analysis.sentiment]
            }`}
          >
            {sentimentLabels[analysis.sentiment]}
          </span>
        )}
      </div>

      {/* AI 요약 */}
      <div className="mb-4">
        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{analysis.summary}</p>
      </div>

      {/* 핵심 키워드 */}
      {analysis.topKeywords.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center gap-1 mb-2">
            <Hash className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-semibold text-gray-600">핵심 키워드</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {analysis.topKeywords.map((keyword, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium"
              >
                {keyword}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 메타 정보 */}
      <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-gray-100">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <TrendingUp className="w-4 h-4" />
            <span>{analysis.newsCount}개 뉴스 분석</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span>{getRelativeTime(analysis.analyzedAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
