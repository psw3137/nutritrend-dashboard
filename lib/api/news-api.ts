/**
 * 네이버 뉴스 검색 API 클라이언트
 */

import axios, { AxiosInstance } from 'axios';
import type {
  NaverNewsResponseRaw,
  NaverNewsItemRaw,
  NewsItem,
  NewsSearchFilter,
  NewsSearchResult,
} from '@/types/news';
import {
  stripHtmlTags,
  parseRFC1123Date,
  formatNewsDate,
  generateNewsId,
} from '@/lib/utils/news-utils';

// API 기본 설정
const API_BASE_URL = 'https://openapi.naver.com/v1/search/news.json';
const CLIENT_ID = process.env.NAVER_CLIENT_ID || '';
const CLIENT_SECRET = process.env.NAVER_CLIENT_SECRET || '';

// Axios 인스턴스 생성
const naverNewsClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'X-Naver-Client-Id': CLIENT_ID,
    'X-Naver-Client-Secret': CLIENT_SECRET,
  },
});

/**
 * Raw 뉴스 아이템을 사용자 친화적 형식으로 변환
 */
function convertNewsItem(raw: NaverNewsItemRaw, keyword?: string): NewsItem {
  const publishedAt = parseRFC1123Date(raw.pubDate);

  return {
    id: generateNewsId(raw.link),
    title: stripHtmlTags(raw.title),
    link: raw.originallink || raw.link,
    naverLink: raw.link,
    description: stripHtmlTags(raw.description),
    publishedAt,
    publishedAtStr: formatNewsDate(publishedAt),
    keyword,
  };
}

/**
 * 뉴스 검색
 * @param filter 검색 필터
 * @returns 검색 결과
 */
export async function searchNews(
  filter: NewsSearchFilter
): Promise<NewsSearchResult> {
  try {
    const params = {
      query: filter.query,
      display: filter.display || 10,
      start: filter.start || 1,
      sort: filter.sort || 'date', // date: 날짜순, sim: 유사도순
    };

    const response = await naverNewsClient.get('', { params });
    const data: NaverNewsResponseRaw = response.data;

    const items = data.items.map((item) => convertNewsItem(item, filter.query));

    return {
      items,
      totalCount: data.total,
      currentStart: data.start,
      displayCount: data.display,
      hasMore: data.start + data.display <= data.total,
      searchedAt: new Date(),
    };
  } catch (error: any) {
    console.error('Naver News API Error:', error.response?.data || error.message);
    throw new Error(
      error.response?.data?.errorMessage || '뉴스 검색 중 오류가 발생했습니다'
    );
  }
}

/**
 * 여러 키워드로 뉴스 검색 (배치)
 * @param keywords 검색 키워드 배열
 * @param displayPerKeyword 키워드당 가져올 뉴스 개수
 * @returns 키워드별 검색 결과 맵
 */
export async function searchNewsByKeywords(
  keywords: string[],
  displayPerKeyword: number = 10
): Promise<Record<string, NewsSearchResult>> {
  try {
    const promises = keywords.map((keyword) =>
      searchNews({ query: keyword, display: displayPerKeyword, sort: 'date' })
    );

    const results = await Promise.all(promises);

    const resultMap: Record<string, NewsSearchResult> = {};
    keywords.forEach((keyword, index) => {
      resultMap[keyword] = results[index];
    });

    return resultMap;
  } catch (error: any) {
    console.error('Batch news search error:', error);
    throw error;
  }
}

/**
 * 최신 뉴스 조회 (특정 키워드)
 * @param keyword 검색 키워드
 * @param limit 개수
 * @returns 뉴스 목록
 */
export async function getLatestNews(
  keyword: string,
  limit: number = 10
): Promise<NewsItem[]> {
  try {
    const result = await searchNews({
      query: keyword,
      display: limit,
      sort: 'date',
    });
    return result.items;
  } catch (error) {
    throw error;
  }
}

/**
 * 식품 관련 트렌드 뉴스 조회
 * @param limit 개수
 * @returns 뉴스 목록
 */
export async function getFoodTrendNews(limit: number = 20): Promise<NewsItem[]> {
  try {
    const keywords = ['식품 트렌드', '건강식품', '영양', '다이어트 식품'];
    const resultsMap = await searchNewsByKeywords(keywords, Math.ceil(limit / keywords.length));

    // 모든 결과를 하나로 합치고 날짜순 정렬
    const allNews = Object.values(resultsMap)
      .flatMap((result) => result.items)
      .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())
      .slice(0, limit);

    return allNews;
  } catch (error) {
    throw error;
  }
}
