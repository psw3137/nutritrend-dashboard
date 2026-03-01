/**
 * 뉴스 검색 API Route
 * GET /api/news/search?query=키워드&display=10&sort=date
 */

import { NextRequest, NextResponse } from 'next/server';
import { searchNews } from '@/lib/api/news-api';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('query');
    const display = parseInt(searchParams.get('display') || '10');
    const start = parseInt(searchParams.get('start') || '1');
    const sort = (searchParams.get('sort') || 'date') as 'sim' | 'date';

    // 필수 파라미터 검증
    if (!query) {
      return NextResponse.json(
        { error: '검색어(query)를 입력해주세요' },
        { status: 400 }
      );
    }

    // 뉴스 검색
    const result = await searchNews({
      query,
      display: Math.min(display, 100), // 최대 100개
      start: Math.max(start, 1),
      sort,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('News search error:', error);
    return NextResponse.json(
      { error: error.message || '뉴스 검색 중 오류가 발생했습니다' },
      { status: 500 }
    );
  }
}
