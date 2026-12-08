// Brand countries: Korean name and flag (PROMPT 5.2 "브랜드 나라").
const NAMES: Record<string, string> = {
  KR: '한국', DE: '독일', JP: '일본', US: '미국', FR: '프랑스', IT: '이탈리아', GB: '영국',
  SE: '스웨덴', CN: '중국', CZ: '체코', ES: '스페인', NL: '네덜란드', IN: '인도', RO: '루마니아',
};

/** "KR" → 🇰🇷 (two regional-indicator letters). */
export function flagOf(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return '';
  return String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

export function countryOf(code: string) {
  return { code, nameKo: NAMES[code] ?? code, flag: flagOf(code) };
}
