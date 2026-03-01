/**
 * Claude API 클라이언트 (트렌드 분석)
 */

import Anthropic from '@anthropic-ai/sdk';
import type { NewsItem, TrendAnalysis } from '@/types/news';
import { extractKeywords } from '@/lib/utils/news-utils';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514';

/**
 * 뉴스 목록을 Claude에게 분석 요청
 * @param newsItems 뉴스 아이템 배열
 * @param keyword 검색 키워드
 * @returns 트렌드 분석 결과
 */
export async function analyzeTrend(
  newsItems: NewsItem[],
  keyword: string
): Promise<TrendAnalysis> {
  try {
    if (newsItems.length === 0) {
      throw new Error('분석할 뉴스가 없습니다');
    }

    // 뉴스 텍스트 조합
    const newsText = newsItems
      .map((item, index) => {
        return `${index + 1}. [${item.publishedAtStr}] ${item.title}\n   ${item.description}`;
      })
      .join('\n\n');

    // Claude에게 분석 요청
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 1024,
      temperature: 0.7,
      messages: [
        {
          role: 'user',
          content: `다음은 "${keyword}" 키워드로 검색한 최신 뉴스 ${newsItems.length}개입니다.

${newsText}

위 뉴스들을 분석하여 다음 형식으로 요약해주세요:

1. **주요 트렌드 요약** (200-400자)
   - 전반적인 트렌드와 주요 이슈를 설명
   - 공통적으로 나타나는 패턴이나 변화 포착

2. **핵심 키워드** (3-5개)
   - 가장 중요한 키워드를 쉼표로 구분하여 나열
   - 예: 건강기능식품, 비건, 단백질

3. **감정 분석** (positive, neutral, negative 중 하나)
   - 전반적인 뉴스 톤과 분위기

응답은 반드시 다음 형식을 따라주세요:
---
[요약]
(여기에 200-400자 요약)

[키워드]
키워드1, 키워드2, 키워드3, ...

[감정]
positive/neutral/negative
---`,
        },
      ],
    });

    const responseText = message.content[0].type === 'text'
      ? message.content[0].text
      : '';

    // 응답 파싱
    const parsed = parseClaudeResponse(responseText, keyword, newsItems);

    return parsed;
  } catch (error: any) {
    console.error('Claude API Error:', error);
    throw new Error(error.message || 'AI 트렌드 분석 중 오류가 발생했습니다');
  }
}

/**
 * Claude 응답 파싱
 */
function parseClaudeResponse(
  responseText: string,
  keyword: string,
  newsItems: NewsItem[]
): TrendAnalysis {
  // 기본값
  let summary = responseText;
  let topKeywords: string[] = [];
  let sentiment: 'positive' | 'neutral' | 'negative' = 'neutral';

  try {
    // [요약] 부분 추출
    const summaryMatch = responseText.match(/\[요약\]([\s\S]*?)\n\n\[키워드\]/);
    if (summaryMatch) {
      summary = summaryMatch[1].trim();
    }

    // [키워드] 부분 추출
    const keywordsMatch = responseText.match(/\[키워드\]([\s\S]*?)\n\n\[감정\]/);
    if (keywordsMatch) {
      const keywordsStr = keywordsMatch[1].trim();
      topKeywords = keywordsStr.split(',').map((k) => k.trim()).filter(Boolean);
    }

    // [감정] 부분 추출
    const sentimentMatch = responseText.match(/\[감정\]([\s\S]*?)$/);
    if (sentimentMatch) {
      const sentimentStr = sentimentMatch[1].trim().toLowerCase();
      if (sentimentStr === 'positive' || sentimentStr === 'neutral' || sentimentStr === 'negative') {
        sentiment = sentimentStr;
      }
    }
  } catch (error) {
    console.warn('Claude response parsing failed, using fallback', error);
  }

  // 키워드가 추출되지 않았으면 자동 추출
  if (topKeywords.length === 0) {
    const allText = newsItems.map((n) => n.title + ' ' + n.description).join(' ');
    topKeywords = extractKeywords(allText, 5);
  }

  return {
    id: `trend_${Date.now()}_${keyword}`,
    keyword,
    summary: summary || '트렌드 분석 결과가 없습니다.',
    newsCount: newsItems.length,
    topKeywords,
    sentiment,
    analyzedAt: new Date(),
    newsItems,
  };
}

/**
 * 여러 키워드에 대한 트렌드 분석 (배치)
 * @param newsMap 키워드별 뉴스 맵
 * @returns 키워드별 트렌드 분석 맵
 */
export async function analyzeTrendsBatch(
  newsMap: Record<string, NewsItem[]>
): Promise<Record<string, TrendAnalysis>> {
  try {
    const keywords = Object.keys(newsMap);
    const promises = keywords.map((keyword) =>
      analyzeTrend(newsMap[keyword], keyword)
    );

    const results = await Promise.all(promises);

    const analysisMap: Record<string, TrendAnalysis> = {};
    keywords.forEach((keyword, index) => {
      analysisMap[keyword] = results[index];
    });

    return analysisMap;
  } catch (error: any) {
    console.error('Batch trend analysis error:', error);
    throw error;
  }
}

/**
 * 간단한 테스트 함수
 */
export async function testClaudeAPI(): Promise<boolean> {
  try {
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 100,
      messages: [
        {
          role: 'user',
          content: '안녕하세요! API 연결 테스트입니다. 짧게 인사해주세요.',
        },
      ],
    });

    console.log('✅ Claude API 연결 성공!');
    console.log('응답:', message.content[0]);
    return true;
  } catch (error: any) {
    console.error('❌ Claude API 연결 실패:', error.message);
    return false;
  }
}
