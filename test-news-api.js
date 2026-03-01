/**
 * 뉴스 API 테스트 스크립트
 * 사용법: node test-news-api.js
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testNewsSearch() {
  console.log('\n📰 뉴스 검색 API 테스트...\n');

  try {
    const response = await axios.get(`${BASE_URL}/api/news/search`, {
      params: {
        query: '건강식품',
        display: 5,
        sort: 'date',
      },
    });

    console.log('✅ 뉴스 검색 성공!');
    console.log(`총 ${response.data.totalCount.toLocaleString()}개 결과`);
    console.log(`${response.data.items.length}개 표시:\n`);

    response.data.items.forEach((news, index) => {
      console.log(`${index + 1}. [${news.publishedAtStr}] ${news.title}`);
      console.log(`   ${news.description.substring(0, 80)}...`);
      console.log(`   링크: ${news.link}\n`);
    });
  } catch (error) {
    console.error('❌ 뉴스 검색 실패:', error.response?.data || error.message);
  }
}

async function testTrendAnalysis() {
  console.log('\n🤖 트렌드 분석 API 테스트...\n');

  try {
    const response = await axios.post(`${BASE_URL}/api/trends/analyze`, {
      keyword: '비건 식품',
      newsCount: 5,
    });

    console.log('✅ 트렌드 분석 성공!');
    console.log(`키워드: ${response.data.keyword}`);
    console.log(`분석 뉴스 개수: ${response.data.newsCount}개`);
    console.log(`핵심 키워드: ${response.data.topKeywords.join(', ')}`);
    console.log(`감정 분석: ${response.data.sentiment}\n`);
    console.log('=== AI 요약 ===');
    console.log(response.data.summary);
    console.log('===============\n');
  } catch (error) {
    console.error('❌ 트렌드 분석 실패:', error.response?.data || error.message);
  }
}

async function runTests() {
  console.log('🚀 API 테스트 시작\n');
  console.log('서버가 http://localhost:3000 에서 실행 중인지 확인하세요!\n');

  await testNewsSearch();
  await testTrendAnalysis();

  console.log('✅ 모든 테스트 완료!');
}

runTests();
