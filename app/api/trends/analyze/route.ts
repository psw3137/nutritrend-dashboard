/**
 * 트렌드 분석 API Route
 * POST /api/trends/analyze
 * Body: { keyword: string, newsCount?: number }
 */

import { NextRequest, NextResponse } from 'next/server';
import { getLatestNews } from '@/lib/api/news-api';
import { analyzeTrend } from '@/lib/api/claude-api';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { keyword, newsCount = 10 } = body;

    // 필수 파라미터 검증
    if (!keyword) {
      return NextResponse.json(
        { error: '키워드(keyword)를 입력해주세요' },
        { status: 400 }
      );
    }

    // 1단계: 뉴스 검색
    const newsItems = await getLatestNews(keyword, newsCount);

    if (newsItems.length === 0) {
      return NextResponse.json(
        { error: '검색 결과가 없습니다' },
        { status: 404 }
      );
    }

    // 2단계: Claude AI 분석
    const analysis = await analyzeTrend(newsItems, keyword);

    return NextResponse.json(analysis);
  } catch (error: any) {
    console.error('Trend analysis error:', error);
    return NextResponse.json(
      { error: error.message || '트렌드 분석 중 오류가 발생했습니다' },
      { status: 500 }
    );
  }
}
