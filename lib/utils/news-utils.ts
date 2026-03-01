/**
 * 뉴스 관련 유틸리티 함수
 */

/**
 * HTML 태그 제거 및 HTML 엔티티 디코딩
 */
export function stripHtmlTags(html: string): string {
  if (!html) return '';

  // HTML 태그 제거
  let text = html.replace(/<[^>]*>/g, '');

  // HTML 엔티티 디코딩
  text = text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');

  // <b> 태그로 감싸진 검색어 강조 제거
  text = text.replace(/<\/?b>/g, '');

  return text.trim();
}

/**
 * RFC 1123 날짜 문자열을 Date 객체로 변환
 */
export function parseRFC1123Date(dateStr: string): Date {
  return new Date(dateStr);
}

/**
 * 날짜를 포맷된 문자열로 변환
 */
export function formatNewsDate(date: Date | string): string {
  const targetDate = typeof date === 'string' ? new Date(date) : date;
  const year = targetDate.getFullYear();
  const month = String(targetDate.getMonth() + 1).padStart(2, '0');
  const day = String(targetDate.getDate()).padStart(2, '0');
  const hours = String(targetDate.getHours()).padStart(2, '0');
  const minutes = String(targetDate.getMinutes()).padStart(2, '0');

  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

/**
 * URL에서 고유 ID 생성 (해시)
 */
export function generateNewsId(url: string): string {
  // 간단한 해시 함수 (실제로는 crypto 모듈 사용 가능)
  let hash = 0;
  for (let i = 0; i < url.length; i++) {
    const char = url.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return `news_${Math.abs(hash).toString(36)}`;
}

/**
 * 텍스트에서 주요 키워드 추출 (간단한 버전)
 */
export function extractKeywords(text: string, limit: number = 5): string[] {
  // 한글, 영문, 숫자로 이루어진 2자 이상 단어 추출
  const words = text.match(/[가-힣a-zA-Z0-9]{2,}/g) || [];

  // 빈도수 계산
  const frequency: Record<string, number> = {};
  words.forEach((word) => {
    frequency[word] = (frequency[word] || 0) + 1;
  });

  // 빈도수 기준 정렬
  const sorted = Object.entries(frequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);

  return sorted.map(([word]) => word);
}

/**
 * 상대 시간 표시 (예: "3시간 전")
 */
export function getRelativeTime(date: Date | string): string {
  const now = new Date();
  const targetDate = typeof date === 'string' ? new Date(date) : date;
  const diffMs = now.getTime() - targetDate.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return '방금 전';
  if (diffMins < 60) return `${diffMins}분 전`;
  if (diffHours < 24) return `${diffHours}시간 전`;
  if (diffDays < 7) return `${diffDays}일 전`;

  return formatNewsDate(date);
}
