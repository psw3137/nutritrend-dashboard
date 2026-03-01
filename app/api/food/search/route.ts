import { NextRequest, NextResponse } from 'next/server';
import { searchFoods } from '@/lib/api/food-api';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const foodName = searchParams.get('foodName');
    const numOfRows = parseInt(searchParams.get('numOfRows') || '10');

    if (!foodName) {
      return NextResponse.json(
        { error: '검색어를 입력해주세요' },
        { status: 400 }
      );
    }

    const result = await searchFoods({
      foodName,
      numOfRows,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Food search error:', error);
    return NextResponse.json(
      { error: error.message || '검색 중 오류가 발생했습니다' },
      { status: 500 }
    );
  }
}
