/**
 * 텍스트 처리 유틸리티
 */

/**
 * 깨진 문자(replacement character) 감지
 */
export function hasBrokenCharacters(text: string): boolean {
  if (!text) return false;

  // Unicode replacement character (�) 및 기타 제어 문자 감지
  const brokenCharPattern = /[\uFFFD\uFFF9-\uFFFB\u0000-\u001F]|�|�/;
  return brokenCharPattern.test(text);
}

/**
 * 깨진 문자를 안전한 텍스트로 대체
 */
export function sanitizeBrokenText(text: string, replacement: string = '?'): string {
  if (!text) return text;

  // 깨진 문자를 replacement로 대체
  return text.replace(/[\uFFFD\uFFF9-\uFFFB\u0000-\u001F]|�|�/g, replacement);
}

/**
 * 깨진 문자를 포함한 텍스트에 경고 표시 추가
 */
export function formatTextWithWarning(text: string): { text: string; hasBroken: boolean } {
  const hasBroken = hasBrokenCharacters(text);

  if (!hasBroken) {
    return { text, hasBroken: false };
  }

  // 깨진 문자를 '*'로 대체
  const sanitized = sanitizeBrokenText(text, '*');

  return {
    text: sanitized,
    hasBroken: true,
  };
}

/**
 * URL에 안전한 문자열로 변환 (인코딩 문제 회피)
 */
export function safeEncodeURIComponent(text: string): string {
  try {
    return encodeURIComponent(text);
  } catch (error) {
    // 인코딩 실패 시 안전한 버전 반환
    return encodeURIComponent(sanitizeBrokenText(text, ''));
  }
}
