/**
 * 뉴스 관련 타입 정의
 */

/**
 * 네이버 뉴스 검색 API Raw 응답
 */
export interface NaverNewsItemRaw {
  title: string;           // 뉴스 제목 (HTML 태그 포함)
  originallink: string;    // 원문 링크
  link: string;            // 네이버 뉴스 링크
  description: string;     // 뉴스 요약 (HTML 태그 포함)
  pubDate: string;         // 발행일 (RFC 1123 형식)
}

export interface NaverNewsResponseRaw {
  lastBuildDate: string;   // 검색 결과 생성 시간
  total: number;           // 총 검색 결과 개수
  start: number;           // 검색 시작 위치
  display: number;         // 한 번에 표시할 검색 결과 개수
  items: NaverNewsItemRaw[];
}

/**
 * 사용자 친화적 뉴스 아이템
 */
export interface NewsItem {
  id: string;              // 고유 ID (link 해시)
  title: string;           // HTML 태그 제거된 제목
  link: string;            // 원문 링크
  naverLink: string;       // 네이버 뉴스 링크
  description: string;     // HTML 태그 제거된 요약
  publishedAt: Date;       // 발행일 (Date 객체)
  publishedAtStr: string;  // 발행일 (포맷된 문자열)
  keyword?: string;        // 검색에 사용된 키워드
}

/**
 * 뉴스 검색 필터
 */
export interface NewsSearchFilter {
  query: string;           // 검색어 (필수)
  display?: number;        // 한 번에 표시할 개수 (기본 10, 최대 100)
  start?: number;          // 검색 시작 위치 (기본 1)
  sort?: 'sim' | 'date';   // 정렬 (sim: 유사도순, date: 날짜순, 기본 date)
}

/**
 * 뉴스 검색 결과
 */
export interface NewsSearchResult {
  items: NewsItem[];
  totalCount: number;
  currentStart: number;
  displayCount: number;
  hasMore: boolean;
  searchedAt: Date;
}

/**
 * 트렌드 분석 결과 (Claude API)
 */
export interface TrendAnalysis {
  id: string;              // 고유 ID
  keyword: string;         // 분석 키워드
  summary: string;         // AI 생성 요약 (200-400자)
  newsCount: number;       // 분석한 뉴스 개수
  topKeywords: string[];   // 주요 키워드 추출
  sentiment?: 'positive' | 'neutral' | 'negative';  // 감정 분석 (선택)
  analyzedAt: Date;        // 분석 시각
  newsItems: NewsItem[];   // 분석에 사용된 뉴스 목록
}

/**
 * 키워드 설정
 */
export interface TrendKeyword {
  id: string;
  keyword: string;
  enabled: boolean;
  createdAt: Date;
  lastCrawledAt?: Date;
}

/**
 * 크롤링 작업 상태
 */
export interface CrawlJob {
  id: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  keywords: string[];
  startedAt?: Date;
  completedAt?: Date;
  error?: string;
  results?: {
    keyword: string;
    newsCount: number;
    analysisId?: string;
  }[];
}
