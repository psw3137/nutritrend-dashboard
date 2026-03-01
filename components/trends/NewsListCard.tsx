'use client';

import type { NewsItem } from '@/types/news';
import { ExternalLink, Calendar } from 'lucide-react';
import { getRelativeTime } from '@/lib/utils/news-utils';

export interface NewsListCardProps {
  newsItems: NewsItem[];
  keyword?: string;
}

export function NewsListCard({ newsItems, keyword }: NewsListCardProps) {
  if (newsItems.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
        <p className="text-gray-500">검색 결과가 없습니다</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      {/* 헤더 */}
      <div className="mb-4">
        <h3 className="text-lg font-bold text-gray-900">
          {keyword ? `"${keyword}" 관련 뉴스` : '뉴스 목록'}
        </h3>
        <p className="text-sm text-gray-500">{newsItems.length}개 뉴스</p>
      </div>

      {/* 뉴스 목록 */}
      <div className="space-y-4">
        {newsItems.map((news) => (
          <div
            key={news.id}
            className="border border-gray-100 rounded-lg p-4 hover:bg-gray-50 transition-colors"
          >
            {/* 제목 및 링크 */}
            <div className="mb-2">
              <a
                href={news.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-base font-semibold text-gray-900 hover:text-blue-600 transition-colors flex items-start gap-2 group"
              >
                <span className="flex-1">{news.title}</span>
                <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-blue-600 flex-shrink-0 mt-0.5" />
              </a>
            </div>

            {/* 요약 */}
            <p className="text-sm text-gray-600 mb-3 line-clamp-2">{news.description}</p>

            {/* 메타 정보 */}
            <div className="flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>{getRelativeTime(news.publishedAt)}</span>
              </div>
              {news.keyword && (
                <span className="px-2 py-0.5 bg-gray-100 rounded text-gray-700">
                  #{news.keyword}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
