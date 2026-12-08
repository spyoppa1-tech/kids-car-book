import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import schema from '../data/schema/brand.schema.json' with { type: 'json' };
import catalog from '../data/segments.json' with { type: 'json' };
import { kidReadyProblems } from '../src/lib/kidReady';
import type { Brand, Variant } from '../src/lib/types';

export interface BrandFile {
  file: string; // e.g. "kia.json"
  data: unknown;
}

export interface ValidationResult {
  errors: string[];
  report: {
    brands: number;
    variants: number;
    kidReady: number;
    hidden: { id: string; problems: string[] }[];
  };
}

// Plausible ranges in mm (PROMPT 11장). Values outside are almost always typos.
export const RANGES = {
  length: [2000, 7000],
  width: [1200, 2600],
  height: [1000, 2500],
  wheelbase: [1500, 4000],
} as const;

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
const validateSchema = ajv.compile(schema);

const segmentIds = new Set(catalog.segments.map((s) => s.id));
const bodyTypeIds = new Set(catalog.bodyTypes.map((b) => b.id));

export function validateBrandFiles(files: BrandFile[], today = new Date()): ValidationResult {
  const errors: string[] = [];
  const hidden: ValidationResult['report']['hidden'] = [];
  const seenIds = new Map<string, string>();
  const brands: Brand[] = [];
  let variants = 0;
  let kidReady = 0;

  const claimId = (id: string, where: string) => {
    const prev = seenIds.get(id);
    if (prev) errors.push(`${where}: id '${id}'가 ${prev}에도 있어요 (id는 하나만 있어야 해요)`);
    else seenIds.set(id, where);
  };

  for (const { file, data } of files) {
    if (!validateSchema(data)) {
      for (const e of validateSchema.errors ?? []) {
        errors.push(`${file}${e.instancePath || '/'}: ${e.message}${e.params && 'allowedValues' in e.params ? ` (${(e.params as { allowedValues: unknown[] }).allowedValues.join(', ')})` : ''}`);
      }
      continue;
    }
    const brand = data as unknown as Brand;
    brands.push(brand);
    if (file !== `${brand.id}.json`) errors.push(`${file}: 파일 이름은 '${brand.id}.json'이어야 해요`);
    claimId(brand.id, file);

    for (const model of brand.models) {
      claimId(model.id, `${file} ${model.id}`);
      for (const gen of model.generations) {
        const gw = `${file} ${gen.id}`;
        claimId(gen.id, gw);
        if (gen.to != null && gen.to < gen.from) errors.push(`${gw}: 단종 연도(${gen.to})가 출시 연도(${gen.from})보다 빨라요`);
        if (gen.from > today.getFullYear() + 1) errors.push(`${gw}: 출시 연도(${gen.from})가 너무 미래예요`);
        for (const v of gen.variants) {
          variants++;
          const vw = `${file} ${v.id}`;
          claimId(v.id, vw);
          errors.push(...checkVariant(v, vw));
          const problems = kidReadyProblems(v);
          if (problems.length === 0) kidReady++;
          else hidden.push({ id: v.id, problems });
        }
      }
    }
  }

  // Brand history links must point to brands that exist.
  const brandIds = new Set(brands.map((b) => b.id));
  for (const b of brands) {
    for (const h of b.history ?? []) {
      for (const link of [h.toBrand, h.fromBrand]) {
        if (link && !brandIds.has(link)) errors.push(`${b.id}.json 연혁(${h.year}): 연결된 브랜드 '${link}'가 없어요`);
      }
    }
  }

  return { errors, report: { brands: brands.length, variants, kidReady, hidden } };
}

export function checkVariant(v: Variant, where: string): string[] {
  const errors: string[] = [];
  if (!segmentIds.has(v.segment)) errors.push(`${where}: 차 크기 등급 '${v.segment}'는 segments.json에 없어요`);
  if (!bodyTypeIds.has(v.bodyType)) errors.push(`${where}: 차 모양 '${v.bodyType}'는 segments.json에 없어요`);

  if (v.seatLayout.length !== v.rows) errors.push(`${where}: 좌석 줄 수(${v.rows})와 좌석 모양 줄 수(${v.seatLayout.length})가 달라요`);
  const sum = v.seatLayout.reduce((a, b) => a + b, 0);
  if (sum !== v.seats) errors.push(`${where}: 좌석 모양의 합(${v.seatLayout.join('-')} = ${sum})과 좌석 수(${v.seats})가 달라요`);
  if (v.seatType && v.seatType.length !== v.rows) errors.push(`${where}: seatType 줄 수(${v.seatType.length})와 좌석 줄 수(${v.rows})가 달라요`);

  const d = v.dimensions;
  for (const [k, [lo, hi]] of Object.entries(RANGES) as [keyof typeof RANGES, readonly [number, number]][]) {
    const val = d[k];
    if (val != null && (val < lo || val > hi)) errors.push(`${where}: ${k} ${val}mm가 범위(${lo}~${hi}mm) 밖이에요`);
  }
  if (d.length != null && d.wheelbase != null && d.wheelbase >= d.length) errors.push(`${where}: 바퀴 사이 거리(${d.wheelbase})가 차 길이(${d.length})보다 같거나 길어요`);

  if (v.confidence === '확인됨') {
    for (const k of ['length', 'width', 'height', 'wheelbase'] as const) {
      if (d[k] == null) errors.push(`${where}: '확인됨'인데 ${k} 값이 비어 있어요`);
    }
    if (v.sources.length === 0) errors.push(`${where}: '확인됨'인데 출처가 없어요`);
  }
  return errors;
}
