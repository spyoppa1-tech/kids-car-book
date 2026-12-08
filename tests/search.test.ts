import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildCars } from '../src/lib/cars';
import { applyFilters, chipOptions, clearFilters, parseFilters, sortCars, toggleParam } from '../src/lib/filters';
import { choseong, jamo, normalize } from '../src/lib/hangul';
import { makeSearcher } from '../src/lib/search';
import type { Brand } from '../src/lib/types';

const dir = new URL('../data/brands/', import.meta.url);
const brands: Brand[] = readdirSync(dir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')));
const cars = buildCars(brands);
const { search } = makeSearcher(cars);
const models = (q: string) => [...new Set(search(q).map((c) => c.nameKo))];

describe('한글 도우미', () => {
  it('초성과 자모로 나눈다', () => {
    expect(choseong('카니발')).toBe('ㅋㄴㅂ');
    expect(choseong('EV9')).toBe('EV9');
    expect(jamo('카니발')).toBe('ㅋㅏㄴㅣㅂㅏㄹ');
    expect(normalize(' BMW 3 Series ')).toBe('bmw3series');
  });
});

describe('검색', () => {
  it('"ㅋㄴㅂ"로 카니발을 찾는다 (1-5 완료 기준)', () => {
    expect(models('ㅋㄴㅂ')).toEqual(['카니발']);
  });
  it('한글·영문·대소문자 모두 같은 결과', () => {
    expect(models('카니발')).toEqual(['카니발']);
    expect(models('carnival')).toEqual(['카니발']);
    expect(models('CARNIVAL')).toEqual(['카니발']);
  });
  it('초성과 글자를 섞어 써도 찾는다', () => {
    expect(models('카ㄴㅂ')).toEqual(['카니발']);
    expect(models('ㅍㄹㅅㅇㄷ')).toEqual(['팰리세이드']);
  });
  it('조금 틀리게 써도 찾는다', () => {
    expect(models('카니벌')).toContain('카니발');
    expect(models('펠리세이드')).toContain('팰리세이드');
    expect(models('sorrento')).toContain('쏘렌토');
  });
  it('브랜드 이름으로 그 브랜드 차가 모두 나온다', () => {
    const kia = search('기아');
    expect(kia.length).toBeGreaterThan(0);
    expect(kia.every((c) => c.brand.id === 'kia')).toBe(true);
  });
  it('빈 칸은 결과 없음, 엉뚱한 말도 결과 없음', () => {
    expect(search('  ')).toEqual([]);
    expect(search('바나나우유')).toEqual([]);
  });
});

describe('필터와 정렬', () => {
  const kid = (qs: string) => parseFilters(new URLSearchParams(qs), false);

  it('3열 칩으로 3열 차만 남는다 (1-5 완료 기준)', () => {
    const out = applyFilters(cars, kid('rows=3'));
    expect(out.length).toBeGreaterThan(0);
    expect(out.every((c) => c.variant.rows === 3)).toBe(true);
  });
  it('"ㅋㄴㅂ" + 3열 = 카니발 7인승만', () => {
    const f = kid('q=ㅋㄴㅂ&rows=3');
    const out = applyFilters(search(f.q), f);
    expect(out.map((c) => `${c.nameKo} ${c.variant.seats}`)).toEqual(['카니발 7']);
  });
  it('9인승 이상 칩', () => {
    expect(applyFilters(cars, kid('seats=9%2B')).every((c) => c.variant.seats >= 9)).toBe(true);
  });
  it('같은 칩을 다시 누르면 꺼지고, 처음으로는 검색어만 남긴다', () => {
    const on = toggleParam(new URLSearchParams('q=a'), 'rows', '3');
    expect(on.get('rows')).toBe('3');
    expect(toggleParam(on, 'rows', '3').get('rows')).toBeNull();
    expect(clearFilters(new URLSearchParams('q=a&rows=3&sort=big')).toString()).toBe('q=a');
  });
  it('아이 모드는 부모용 조건을 무시한다', () => {
    const f = kid('confidence=미확인&sort=wheelbase');
    expect(f.confidence).toBeUndefined();
    expect(f.sort).toBeUndefined();
    expect(parseFilters(new URLSearchParams('confidence=미확인&sort=wheelbase'), true)).toMatchObject({
      confidence: '미확인',
      sort: 'wheelbase',
    });
  });
  it('큰 차부터 / 작은 차부터', () => {
    const big = sortCars(cars, kid('sort=big')).map((c) => c.variant.dimensions.length ?? 0);
    expect(big).toEqual([...big].sort((a, b) => b - a));
    const small = sortCars(cars, kid('sort=small')).map((c) => c.variant.dimensions.length ?? 0);
    expect(small).toEqual([...small].sort((a, b) => a - b));
  });
  it('칩은 데이터에 있는 것만 나온다', () => {
    const o = chipOptions(cars);
    for (const r of o.rows) expect(cars.some((c) => c.variant.rows === r)).toBe(true);
    expect(o.seats.at(-1)).toBe('9+');
  });
});
