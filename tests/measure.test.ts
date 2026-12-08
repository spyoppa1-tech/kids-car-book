import { describe, expect, it } from 'vitest';
import { heightByMe, lengthByBed, lengthByMe, mm, parseMyHeight, timesInWords } from '../src/lib/measure';

describe('아이용 숫자 표현', () => {
  it('쉼표를 넣고 소수는 쓰지 않는다', () => {
    expect(mm(5155)).toBe('5,155');
    for (const s of [lengthByMe(5155, 125), lengthByBed(4324), heightByMe(1775, 125)]) {
      expect(s).not.toMatch(/\d\.\d/);
    }
  });
  it('몇 배인지 반 단위로 말한다', () => {
    expect(timesInWords(4100, 1000, '명')).toBe('4명');
    expect(timesInWords(4500, 1000, '명')).toBe('4명 반');
    expect(timesInWords(4900, 1000, '명')).toBe('5명');
    expect(timesInWords(600, 1000, '개')).toBe('반 개');
  });
  it('내 키로 재 보기', () => {
    expect(lengthByMe(5155, 125)).toBe('차 길이 = 내 키 4명을 눕힌 만큼');
    expect(lengthByMe(4815, 125)).toBe('차 길이 = 내 키 4명을 눕힌 만큼');
    expect(lengthByMe(5060, 115)).toBe('차 길이 = 내 키 4명 반을 눕힌 만큼');
    expect(heightByMe(1775, 125)).toBe('차 키는 내 키보다 53cm 커요');
    expect(heightByMe(1304, 140)).toBe('차 키는 내 키보다 10cm 작아요');
    expect(heightByMe(1255, 125)).toBe('차 키는 내 키랑 거의 같아요');
  });
  it('침대와 비교한다', () => {
    expect(lengthByBed(5155)).toBe('차 길이 = 어른 침대 2개 반 길이');
  });
  it('키는 80~200cm 정수만 받는다', () => {
    expect(parseMyHeight('125')).toBe(125);
    expect(parseMyHeight('12')).toBeNull();
    expect(parseMyHeight('125.5')).toBeNull();
    expect(parseMyHeight('abc')).toBeNull();
  });
});
