import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildCars } from '../src/lib/cars';
import { addToCompare, crowns, extremes, favoritesFile, parseIds, readFavoritesFile, readIdList, toggleId } from '../src/lib/collections';
import type { Brand } from '../src/lib/types';

const dir = new URL('../data/brands/', import.meta.url);
const cars = buildCars(
  readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as Brand),
);
const car = (id: string) => cars.find((c) => c.id === id)!;

describe('즐겨찾기와 비교 바구니', () => {
  it('하트는 누를 때마다 켜지고 꺼진다', () => {
    expect(toggleId([], 'a')).toEqual(['a']);
    expect(toggleId(['a', 'b'], 'a')).toEqual(['b']);
  });
  it('비교는 5대까지, 6번째는 거절하고 알린다', () => {
    let list: string[] = [];
    for (const id of ['a', 'b', 'c', 'd', 'e']) list = addToCompare(list, id).list;
    expect(list).toHaveLength(5);
    expect(addToCompare(list, 'f')).toEqual({ list, full: true });
    expect(addToCompare(list, 'a')).toEqual({ list, full: false });
  });
  it('주소의 목록은 중복 없이 5대까지', () => {
    expect(parseIds('a,b,a,,c,d,e,f')).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(parseIds(null)).toEqual([]);
  });
  it('저장된 목록이 망가져 있어도 멈추지 않는다', () => {
    expect(readIdList('not json')).toEqual([]);
    expect(readIdList('{"a":1}')).toEqual([]);
    expect(readIdList('["a", 3, "a", "b"]')).toEqual(['a', 'b']);
  });
  it('즐겨찾기 파일 내보내기·가져오기', () => {
    const text = JSON.stringify(favoritesFile(['a', 'b']));
    expect(readFavoritesFile(text)).toEqual(['a', 'b']);
    expect(readFavoritesFile('{"ids":["a"]}')).toBeNull();
    expect(readFavoritesFile('엉망')).toBeNull();
  });
});

describe('왕관', () => {
  it('제일 긴 차·높은 차·많이 타는 차', () => {
    const list = [car('kia-carnival-2027-9p'), car('kia-sorento-2027-5p'), car('bmw-z4-g29-lci-2p')];
    expect(crowns(list)).toEqual({
      length: ['kia-carnival-2027-9p'],
      height: ['kia-carnival-2027-9p'],
      seats: ['kia-carnival-2027-9p'],
    });
  });
  it('모두 같으면 왕관이 없고, 같은 1등은 모두 받는다', () => {
    const same = [car('kia-carnival-2027-7p'), car('kia-carnival-2027-9p')];
    const c = crowns(same);
    expect(c.length).toEqual([]);
    expect(c.seats).toEqual(['kia-carnival-2027-9p']);
  });
  it('표의 가장 큰 값·작은 값', () => {
    expect(extremes([5, 3, 9])).toEqual({ max: 9, min: 3 });
    expect(extremes([4, 4])).toBeNull();
    expect(extremes([4, null])).toBeNull();
  });
});
