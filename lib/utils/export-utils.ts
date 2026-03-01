/**
 * 영양성분 데이터 내보내기 유틸리티
 * CSV 및 Excel 형식으로 데이터 변환 및 다운로드
 */

import * as XLSX from 'xlsx';
import type { FoodItem } from '@/types/food';

/**
 * FoodItem 배열을 CSV 문자열로 변환
 */
export function convertToCSV(foods: FoodItem[]): string {
  if (foods.length === 0) {
    return '';
  }

  // CSV 헤더
  const headers = [
    '식품명',
    '식품코드',
    '식품분류',
    '1회 제공량',
    '열량(kcal)',
    '탄수화물(g)',
    '단백질(g)',
    '지방(g)',
    '포화지방(g)',
    '트랜스지방(g)',
    '콜레스테롤(mg)',
    '나트륨(mg)',
    '식이섬유(g)',
    '당류(g)',
    '칼슘(mg)',
    '철(mg)',
    '비타민A(μg RAE)',
    '비타민C(mg)',
    '출처',
  ];

  // CSV 행 생성
  const rows = foods.map((food) => [
    escapeCSVValue(food.foodName),
    escapeCSVValue(food.foodCode),
    escapeCSVValue(food.foodCategory),
    escapeCSVValue(food.servingSize),
    food.calories?.toFixed(1) || '',
    food.carbohydrate?.toFixed(1) || '',
    food.protein?.toFixed(1) || '',
    food.fat?.toFixed(1) || '',
    food.saturatedFat?.toFixed(1) || '',
    food.transFat?.toFixed(1) || '',
    food.cholesterol?.toFixed(1) || '',
    food.sodium?.toFixed(1) || '',
    food.dietaryFiber?.toFixed(1) || '',
    food.sugars?.toFixed(1) || '',
    food.calcium?.toFixed(1) || '',
    food.iron?.toFixed(1) || '',
    food.vitaminA?.toFixed(1) || '',
    food.vitaminC?.toFixed(1) || '',
    escapeCSVValue(food.dataSource || ''),
  ]);

  // CSV 문자열 생성 (UTF-8 BOM 추가 - Excel에서 한글 깨짐 방지)
  const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  return '\uFEFF' + csvContent; // BOM 추가
}

/**
 * CSV 값 이스케이프 (쉼표, 따옴표, 줄바꿈 처리)
 */
function escapeCSVValue(value: string): string {
  if (!value) return '';

  // 쉼표, 따옴표, 줄바꿈이 포함된 경우 따옴표로 감싸기
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }

  return value;
}

/**
 * FoodItem 배열을 Excel 워크북으로 변환
 */
export function convertToExcel(foods: FoodItem[]): XLSX.WorkBook {
  // 워크시트 데이터 생성
  const data = foods.map((food) => ({
    식품명: food.foodName,
    식품코드: food.foodCode,
    식품분류: food.foodCategory,
    '1회 제공량': food.servingSize,
    '열량(kcal)': food.calories?.toFixed(1) || '',
    '탄수화물(g)': food.carbohydrate?.toFixed(1) || '',
    '단백질(g)': food.protein?.toFixed(1) || '',
    '지방(g)': food.fat?.toFixed(1) || '',
    '포화지방(g)': food.saturatedFat?.toFixed(1) || '',
    '트랜스지방(g)': food.transFat?.toFixed(1) || '',
    '콜레스테롤(mg)': food.cholesterol?.toFixed(1) || '',
    '나트륨(mg)': food.sodium?.toFixed(1) || '',
    '식이섬유(g)': food.dietaryFiber?.toFixed(1) || '',
    '당류(g)': food.sugars?.toFixed(1) || '',
    '칼슘(mg)': food.calcium?.toFixed(1) || '',
    '철(mg)': food.iron?.toFixed(1) || '',
    '비타민A(μg RAE)': food.vitaminA?.toFixed(1) || '',
    '비타민C(mg)': food.vitaminC?.toFixed(1) || '',
    출처: food.dataSource || '',
  }));

  // 워크시트 생성
  const worksheet = XLSX.utils.json_to_sheet(data);

  // 열 너비 자동 조정
  const columnWidths = [
    { wch: 30 }, // 식품명
    { wch: 15 }, // 식품코드
    { wch: 20 }, // 식품분류
    { wch: 15 }, // 1회 제공량
    { wch: 12 }, // 열량
    { wch: 12 }, // 탄수화물
    { wch: 12 }, // 단백질
    { wch: 12 }, // 지방
    { wch: 12 }, // 포화지방
    { wch: 12 }, // 트랜스지방
    { wch: 15 }, // 콜레스테롤
    { wch: 12 }, // 나트륨
    { wch: 12 }, // 식이섬유
    { wch: 12 }, // 당류
    { wch: 12 }, // 칼슘
    { wch: 12 }, // 철
    { wch: 15 }, // 비타민A
    { wch: 12 }, // 비타민C
    { wch: 20 }, // 출처
  ];
  worksheet['!cols'] = columnWidths;

  // 워크북 생성
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '영양성분');

  return workbook;
}

/**
 * CSV 파일 다운로드
 */
export function downloadCSV(foods: FoodItem[], filename: string = 'nutrition_data.csv') {
  const csvContent = convertToCSV(foods);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, filename);
}

/**
 * Excel 파일 다운로드
 */
export function downloadExcel(foods: FoodItem[], filename: string = 'nutrition_data.xlsx') {
  const workbook = convertToExcel(foods);
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  downloadBlob(blob, filename);
}

/**
 * Blob 다운로드 헬퍼 함수
 */
function downloadBlob(blob: Blob, filename: string) {
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.href = url;
  link.download = filename;
  link.style.display = 'none';

  document.body.appendChild(link);
  link.click();

  // 정리
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * 파일명 생성 (타임스탬프 포함)
 */
export function generateFilename(prefix: string, extension: 'csv' | 'xlsx'): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
  return `${prefix}_${timestamp}.${extension}`;
}
