// Data types that mirror data/schema/brand.schema.json.

export type Confidence = '확인됨' | '부분 확인' | '미확인';
export type HistoryType = '설립' | '합병' | '흡수' | '사명 변경' | '브랜드 폐지' | '파산/청산';
export type SourceField = 'dimensions' | 'seats' | 'seatLayout' | 'seatType' | 'period' | 'specs' | 'history';

export interface Media {
  file: string;
  author: string;
  license: string;
  source: string;
}

export interface Source {
  fields: SourceField[];
  title: string;
  url: string;
  verifiedAt: string;
}

export interface Dimensions {
  length: number | null;
  width: number | null;
  height: number | null;
  wheelbase: number | null;
}

export interface Variant {
  id: string;
  label: string;
  market: string;
  bodyType: string;
  segment: string;
  driveSide?: 'left' | 'right';
  rows: number;
  seatLayout: number[];
  seatType?: ('bench' | 'captain' | 'single')[];
  seats: number;
  dimensions: Dimensions;
  specs?: Record<string, unknown>;
  image?: Media;
  sources: Source[];
  confidence: Confidence;
  note?: string;
}

export interface Generation {
  id: string;
  name: string;
  code?: string;
  from: number;
  to: number | null;
  variants: Variant[];
}

export interface Model {
  id: string;
  nameKo: string;
  nameEn: string;
  aliases?: string[];
  generations: Generation[];
}

export interface HistoryEvent {
  year: number;
  type: HistoryType;
  toBrand?: string;
  fromBrand?: string;
  note: string;
  sources?: Source[];
}

export interface Brand {
  id: string;
  nameKo: string;
  nameEn: string;
  country: string;
  status: 'active' | 'defunct';
  logo?: Media;
  history?: HistoryEvent[];
  models: Model[];
}

export interface Segment {
  id: string;
  kidLabel: string;
  group: string;
  order: number;
  eu: string;
  kr: string;
}

export interface BodyType {
  id: string;
  kidLabel: string;
  explain: string;
}

/** One selectable car: a variant together with the names around it. */
export interface Car {
  id: string;
  brand: Brand;
  model: Model;
  generation: Generation;
  variant: Variant;
  kidReady: boolean;
  /** Name for cards (the model name). */
  nameKo: string;
  nameEn: string;
}
