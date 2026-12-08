// Loads every brand file at build time and flattens it into one list of cars.
import catalogJson from '../../data/segments.json';
import glossaryJson from '../../data/glossary.json';
import { isKidReady } from '../lib/kidReady';
import type { Brand, BodyType, Generation, Model, Segment, Variant } from '../lib/types';

const files = import.meta.glob<Brand>('../../data/brands/*.json', { eager: true, import: 'default' });

export const brands: Brand[] = Object.values(files).sort((a, b) => a.nameKo.localeCompare(b.nameKo, 'ko'));
export const segments: Segment[] = catalogJson.segments;
export const bodyTypes: BodyType[] = catalogJson.bodyTypes;
export const glossary = glossaryJson.terms;

/** One selectable car: a variant together with the names around it. */
export interface Car {
  id: string;
  brand: Brand;
  model: Model;
  generation: Generation;
  variant: Variant;
  kidReady: boolean;
  /** Name for cards: model name plus the variant label. */
  nameKo: string;
  nameEn: string;
}

export const cars: Car[] = brands.flatMap((brand) =>
  brand.models.flatMap((model) =>
    model.generations.flatMap((generation) =>
      generation.variants.map((variant) => ({
        id: variant.id,
        brand,
        model,
        generation,
        variant,
        kidReady: isKidReady(variant),
        nameKo: `${model.nameKo}`,
        nameEn: `${model.nameEn}`,
      })),
    ),
  ),
);

const byId = new Map(cars.map((c) => [c.id, c]));
export const findCar = (id: string) => byId.get(id);

export const segmentOf = (id: string) => segments.find((s) => s.id === id);
export const bodyTypeOf = (id: string) => bodyTypes.find((b) => b.id === id);

/** Cars visible in the current mode: kids see only fully verified cars. */
export const visibleCars = (parent: boolean) => (parent ? cars : cars.filter((c) => c.kidReady));
