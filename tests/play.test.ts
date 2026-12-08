import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildCars } from '../src/lib/cars';
import { LENGTH_GAP_MM, makeQuiz } from '../src/lib/quiz';
import { seeded } from '../src/lib/random';
import { addStamp, boards, dayLabel, goalProgress, readStamps, removeStamp, today } from '../src/lib/stamps';
import type { Brand } from '../src/lib/types';

const dir = new URL('../data/brands/', import.meta.url);
const cars = buildCars(
  readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as Brand),
).filter((c) => c.kidReady);

describe('퀴즈', () => {
  it('언제나 5문제, 문제마다 정답은 딱 하나, 보기는 겹치지 않는다', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const quiz = makeQuiz(cars, seeded(seed));
      expect(quiz).toHaveLength(5);
      for (const q of quiz) {
        expect(q.options.filter((o) => o.correct)).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(q.options.length);
        expect(q.options.length).toBeGreaterThanOrEqual(2);
      }
    }
  });
  it('정답은 데이터와 맞는다', () => {
    for (let seed = 1; seed <= 200; seed++) {
      for (const q of makeQuiz(cars, seeded(seed))) {
        const right = q.options.find((o) => o.correct)!;
        const c = q.cars[0];
        if (q.kind === 'seats') expect(right.label).toBe(`${c.variant.seats}인승`);
        if (q.kind === 'rows') expect(right.label).toBe(`${c.variant.rows}열`);
        if (q.kind === 'country') expect(right.label).toContain(c.brand.country === 'KR' ? '한국' : '독일');
        if (q.kind === 'longer') {
          const [a, b] = q.cars.map((x) => x.variant.dimensions.length!);
          expect(Math.abs(a - b)).toBeGreaterThanOrEqual(LENGTH_GAP_MM);
          expect(right.car!.variant.dimensions.length).toBe(Math.max(a, b));
        }
      }
    }
  });
  it('문제 종류가 섞이고, 같은 시드는 같은 퀴즈', () => {
    const kinds = new Set(makeQuiz(cars, seeded(7)).map((q) => q.kind));
    expect(kinds.size).toBeGreaterThanOrEqual(3);
    expect(makeQuiz(cars, seeded(7)).map((q) => q.prompt)).toEqual(makeQuiz(cars, seeded(7)).map((q) => q.prompt));
  });
  it('소수가 나오지 않는다', () => {
    for (let seed = 1; seed <= 50; seed++) {
      for (const q of makeQuiz(cars, seeded(seed))) expect(`${q.prompt} ${q.answer} ${q.options.map((o) => o.label).join()}`).not.toMatch(/\d\.\d/);
    }
  });
  it('차가 없으면 문제도 없다', () => {
    expect(makeQuiz([], seeded(1))).toEqual([]);
  });
});

describe('봤어요! 도장', () => {
  it('날짜만 저장하고, 같은 차는 한 번만', () => {
    let s = addStamp([], 'a', '2026-12-08');
    s = addStamp(s, 'a', '2026-12-09');
    expect(s).toEqual([{ id: 'a', date: '2026-12-08' }]);
    expect(removeStamp(s, 'a')).toEqual([]);
    expect(today(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(dayLabel('2026-12-08')).toBe('12월 8일');
  });
  it('저장된 기록이 망가져 있어도 멈추지 않는다', () => {
    expect(readStamps('엉망')).toEqual([]);
    expect(readStamps('[{"id":"a","date":"2026-12-08","place":"x"},{"id":"a","date":"2026-12-09"},{"id":3}]')).toEqual([
      { id: 'a', date: '2026-12-08' },
    ]);
  });
  it('도전 과제와 도장판', () => {
    const seen = cars.filter((c) => c.variant.rows >= 3).slice(0, 2);
    const p = goalProgress(cars, seen);
    expect(p.find((x) => x.goal.id === 'rows3')?.done).toBe(2);
    // The book has only one German brand now, so that challenge is hidden instead of impossible.
    expect(p.find((x) => x.goal.id === 'de-brands')).toBeUndefined();
    const b = boards(cars, seen, (c) => c.brand.id);
    expect(b.reduce((n, x) => n + x.total, 0)).toBe(cars.length);
    expect(b.reduce((n, x) => n + x.seen, 0)).toBe(2);
  });
});
