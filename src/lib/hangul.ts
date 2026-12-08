// Hangul helpers for search: initial consonants (초성) and full jamo spelling.

const BASE = 0xac00;
const LAST = 0xd7a3;
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];

const isSyllable = (code: number) => code >= BASE && code <= LAST;

/** Lower case, NFC, and no spaces or punctuation: "BMW 3 Series" → "bmw3series". */
export function normalize(text: string): string {
  return text.normalize('NFC').toLowerCase().replace(/[\s\-_.·,()/]+/g, '');
}

/** "카니발" → "ㅋㄴㅂ". Letters that are not Hangul syllables stay as they are. */
export function choseong(text: string): string {
  let out = '';
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    out += isSyllable(code) ? CHO[Math.floor((code - BASE) / 588)] : ch;
  }
  return out;
}

/** "카니발" → "ㅋㅏㄴㅣㅂㅏㄹ", so one wrong vowel is a small difference for typo matching. */
export function jamo(text: string): string {
  let out = '';
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (!isSyllable(code)) {
      out += ch;
      continue;
    }
    const i = code - BASE;
    out += CHO[Math.floor(i / 588)] + JUNG[Math.floor((i % 588) / 28)] + JONG[i % 28];
  }
  return out;
}

/** True when the text has a bare consonant like "ㅋ" (U+3131–U+314E), meaning the child typed initials. */
export function hasBareConsonant(text: string): boolean {
  return /[\u3131-\u314e]/.test(text);
}
