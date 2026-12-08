import { describe, expect, it } from 'vitest';
import sample from './fixtures/sample-brand.json' with { type: 'json' };
import { validateBrandFiles } from '../scripts/validate-core';
import { isKidReady } from '../src/lib/kidReady';
import type { Brand } from '../src/lib/types';

const clone = (): Brand => structuredClone(sample) as Brand;
const run = (b: unknown, file = 'sample-brand.json') => validateBrandFiles([{ file, data: b }]);
const v0 = (b: Brand) => b.models[0].generations[0].variants[0];

describe('데이터 검사기', () => {
  it('올바른 예시는 통과하고 보고서를 만든다', () => {
    const r = run(clone());
    expect(r.errors).toEqual([]);
    expect(r.report).toMatchObject({ brands: 1, variants: 2, kidReady: 1 });
    expect(r.report.hidden.map((h) => h.id)).toEqual(['sample-suv-g2-5p']);
  });

  it('좌석 모양 합계와 좌석 수가 다르면 잡는다', () => {
    const b = clone();
    v0(b).seats = 8;
    expect(run(b).errors.join()).toContain('좌석 모양의 합');
  });

  it('좌석 줄 수와 좌석 모양 줄 수가 다르면 잡는다', () => {
    const b = clone();
    v0(b).rows = 2;
    expect(run(b).errors.join()).toContain('좌석 줄 수(2)');
  });

  it('크기 값이 범위를 벗어나면 잡는다 (mm 대신 cm로 쓴 실수)', () => {
    const b = clone();
    v0(b).dimensions.length = 480;
    expect(run(b).errors.join()).toContain('length 480mm');
  });

  it('바퀴 사이 거리가 차 길이보다 길면 잡는다', () => {
    const b = clone();
    v0(b).dimensions.wheelbase = 3900;
    v0(b).dimensions.length = 3800;
    expect(run(b).errors.join()).toContain('바퀴 사이 거리');
  });

  it("'확인됨'인데 값이나 출처가 비어 있으면 잡는다", () => {
    const b = clone();
    v0(b).dimensions.width = null;
    v0(b).sources = [];
    const errs = run(b).errors.join();
    expect(errs).toContain('width 값이 비어');
    expect(errs).toContain('출처가 없어요');
  });

  it('목록에 없는 차 크기 등급과 차 모양을 잡는다', () => {
    const b = clone();
    v0(b).segment = 'huge';
    v0(b).bodyType = 'rocket';
    const errs = run(b).errors.join();
    expect(errs).toContain("'huge'");
    expect(errs).toContain("'rocket'");
  });

  it('같은 id가 두 번 나오면 잡는다', () => {
    const b = clone();
    b.models[0].generations[0].variants[1].id = v0(b).id;
    expect(run(b).errors.join()).toContain('id는 하나만');
  });

  it('파일 이름과 브랜드 id가 다르면 잡는다', () => {
    expect(run(clone(), 'other.json').errors.join()).toContain("'sample-brand.json'");
  });

  it('연혁이 없는 브랜드를 가리키면 잡는다', () => {
    const b = clone();
    b.history![0].toBrand = 'ghost-brand';
    expect(run(b).errors.join()).toContain('ghost-brand');
  });

  it('필수 항목이 빠지거나 형식이 틀리면 스키마가 잡는다', () => {
    const b = clone() as unknown as Record<string, unknown>;
    delete b.nameKo;
    b.country = 'Germany';
    const errs = run(b).errors.join();
    expect(errs).toContain('nameKo');
    expect(errs).toContain('/country');
  });

  it('사진이 있으면 저작자·라이선스·원본 링크가 있어야 한다', () => {
    const b = clone();
    (v0(b) as unknown as Record<string, unknown>).image = { file: 'cars/x.webp' };
    expect(run(b).errors.join()).toContain('image');
  });
});

describe('아이 모드 표시 조건', () => {
  it('확인되고 출처가 있는 사양만 아이 모드에 나온다', () => {
    const b = clone();
    expect(isKidReady(v0(b))).toBe(true);
    expect(isKidReady(b.models[0].generations[0].variants[1])).toBe(false);
  });

  it('좌석 출처가 빠지면 아이 모드에서 숨긴다', () => {
    const b = clone();
    v0(b).sources[0].fields = ['dimensions'];
    expect(isKidReady(v0(b))).toBe(false);
  });
});
