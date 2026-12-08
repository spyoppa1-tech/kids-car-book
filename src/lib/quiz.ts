// Quiz questions made only from verified data (PROMPT 8.1).
import { countryOf } from './country';
import { shuffle } from './random';
import type { Car } from './types';

export type QuizKind = 'seats' | 'rows' | 'longer' | 'country';

export interface Option {
  label: string;
  correct: boolean;
  /** For "which is longer": the car this option stands for. */
  car?: Car;
}

export interface Question {
  kind: QuizKind;
  prompt: string;
  /** Cars shown with the question. */
  cars: Car[];
  options: Option[];
  /** Where "자세히 보기" goes after a wrong answer. */
  answerCar: Car;
  /** The answer said as a sentence, shown after answering. */
  answer: string;
}

const name = (c: Car) => `${c.brand.nameKo} ${c.nameKo}`;
/** Countries offered as wrong choices when the data has only one or two. */
const COUNTRY_POOL = ['KR', 'DE', 'JP', 'US', 'FR', 'IT', 'GB', 'SE'];

/** Two cars count as "different length" only if a child could see it: 150mm or more apart. */
export const LENGTH_GAP_MM = 150;

function numberOptions(right: number, pool: number[], unit: string, rnd: () => number): Option[] {
  const wrong = shuffle([...new Set(pool.filter((n) => n !== right))], rnd).slice(0, 2);
  return [right, ...wrong].sort((a, b) => a - b).map((n) => ({ label: `${n}${unit}`, correct: n === right }));
}

function seatsQ(c: Car, rnd: () => number): Question {
  const s = c.variant.seats;
  return {
    kind: 'seats',
    prompt: '이 차는 몇 인승일까?',
    cars: [c],
    options: numberOptions(s, [2, 4, 5, 6, 7, 8, 9, 11, s - 2, s + 2].filter((n) => n >= 2), '인승', rnd),
    answerCar: c,
    answer: `${name(c)}는 ${s}명이 탈 수 있어요.`,
  };
}

function rowsQ(c: Car, rnd: () => number): Question {
  const r = c.variant.rows;
  return {
    kind: 'rows',
    prompt: '이 차는 좌석이 몇 줄일까?',
    cars: [c],
    options: numberOptions(r, [1, 2, 3, 4], '열', rnd),
    answerCar: c,
    answer: `${name(c)}는 좌석이 ${r}줄이에요.`,
  };
}

function longerQ(a: Car, b: Car): Question {
  const la = a.variant.dimensions.length!;
  const lb = b.variant.dimensions.length!;
  const long = la > lb ? a : b;
  return {
    kind: 'longer',
    prompt: '둘 중 더 긴 차는?',
    cars: [a, b],
    options: [a, b].map((c) => ({ label: name(c), correct: c === long, car: c })),
    answerCar: long,
    answer: `${name(long)}가 ${Math.abs(la - lb).toLocaleString('ko-KR')}mm 더 길어요.`,
  };
}

function countryQ(c: Car, rnd: () => number): Question {
  const right = c.brand.country;
  const wrong = shuffle(COUNTRY_POOL.filter((x) => x !== right), rnd).slice(0, 2);
  const opts = shuffle([right, ...wrong], rnd);
  return {
    kind: 'country',
    prompt: `${c.brand.nameKo}는 어느 나라 브랜드일까?`,
    cars: [c],
    options: opts.map((code) => {
      const k = countryOf(code);
      return { label: `${k.flag} ${k.nameKo}`, correct: code === right };
    }),
    answerCar: c,
    answer: `${c.brand.nameKo}는 ${countryOf(right).nameKo} 브랜드예요.`,
  };
}

/** Five questions (fewer only if the data is tiny), mixing kinds and not repeating a car more than needed. */
export function makeQuiz(cars: Car[], rnd: () => number, count = 5): Question[] {
  const pool = shuffle(cars, rnd);
  if (!pool.length) return [];
  const kinds = shuffle<QuizKind>(['seats', 'rows', 'longer', 'country'], rnd);
  const out: Question[] = [];
  const usedCars = new Set<string>();
  const usedBrands = new Set<string>();
  const next = (ok: (c: Car) => boolean = () => true) =>
    pool.find((c) => !usedCars.has(c.id) && ok(c)) ?? pool.find(ok);

  for (let i = 0; out.length < count && i < count * 4; i++) {
    const kind = kinds[i % kinds.length];
    let q: Question | undefined;
    if (kind === 'seats' || kind === 'rows') {
      const c = next();
      if (c) q = kind === 'seats' ? seatsQ(c, rnd) : rowsQ(c, rnd);
    } else if (kind === 'country') {
      const c = next((x) => !usedBrands.has(x.brand.id));
      if (c && !usedBrands.has(c.brand.id)) {
        usedBrands.add(c.brand.id);
        q = countryQ(c, rnd);
      }
    } else {
      const a = next((x) => x.variant.dimensions.length !== null);
      const b = a && pool.find((x) => x.id !== a.id && x.model.id !== a.model.id && x.variant.dimensions.length !== null &&
        Math.abs(x.variant.dimensions.length - a.variant.dimensions.length!) >= LENGTH_GAP_MM);
      if (a && b) q = longerQ(a, b);
    }
    if (q) {
      q.cars.forEach((c) => usedCars.add(c.id));
      out.push(q);
    }
  }
  return out;
}
