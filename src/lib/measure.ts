// Number wording for kids (PROMPT 3.2): whole numbers only, no decimals in kid mode.

/** 5155 → "5,155" */
export const mm = (n: number) => n.toLocaleString('ko-KR');

/** Parent mode only: 5155 → "약 5.2m". */
export const meters = (n: number) => `약 ${(n / 1000).toFixed(1)}m`;

/**
 * How many times `part` fits in `whole`, in halves and without decimals:
 * 4.1 → "4명", 4.5 → "4명 반", 4.9 → "5명", 0.5 → "반 명".
 */
export function timesInWords(whole: number, part: number, unit: string): string {
  const halves = Math.round((whole / part) * 2);
  const n = Math.floor(halves / 2);
  if (halves % 2 === 0) return `${Math.max(n, 1)}${unit}`;
  return n === 0 ? `반 ${unit}` : `${n}${unit} 반`;
}

export const MY_HEIGHT_MIN = 80;
export const MY_HEIGHT_MAX = 200;

/** A child's height in whole cm, or null when it is not a sensible number. */
export function parseMyHeight(text: string | null): number | null {
  if (!text) return null;
  const n = Number(text.trim());
  if (!Number.isInteger(n) || n < MY_HEIGHT_MIN || n > MY_HEIGHT_MAX) return null;
  return n;
}

/** "차 길이 = 내 키 4명 반을 눕힌 만큼" */
export function lengthByMe(lengthMm: number, myCm: number): string {
  return `차 길이 = 내 키 ${timesInWords(lengthMm, myCm * 10, '명')}을 눕힌 만큼`;
}

/** "차 키는 내 키보다 51cm 커요" / "…작아요" / "내 키랑 거의 같아요" */
export function heightByMe(heightMm: number, myCm: number): string {
  const diff = Math.round(heightMm / 10) - myCm;
  if (Math.abs(diff) <= 2) return '차 키는 내 키랑 거의 같아요';
  return `차 키는 내 키보다 ${Math.abs(diff)}cm ${diff > 0 ? '커요' : '작아요'}`;
}

/** Without a height: compare with an adult bed (2,000mm). */
export const BED_MM = 2000;
export function lengthByBed(lengthMm: number): string {
  return `차 길이 = 어른 침대 ${timesInWords(lengthMm, BED_MM, '개')} 길이`;
}
