// Loads every brand file at build time and flattens it into one list of cars.
import catalogJson from '../../data/segments.json';
import glossaryJson from '../../data/glossary.json';
import { buildCars } from '../lib/cars';
import type { Brand, BodyType, Car, Segment } from '../lib/types';

const files = import.meta.glob<Brand>('../../data/brands/*.json', { eager: true, import: 'default' });

export const brands: Brand[] = Object.values(files).sort((a, b) => a.nameKo.localeCompare(b.nameKo, 'ko'));
export const segments: Segment[] = catalogJson.segments;
export const bodyTypes: BodyType[] = catalogJson.bodyTypes;
export const glossary = glossaryJson.terms;

export type { Car };

export const cars: Car[] = buildCars(brands);

const byId = new Map(cars.map((c) => [c.id, c]));
export const findCar = (id: string) => byId.get(id);

export const segmentOf = (id: string) => segments.find((s) => s.id === id);
export const bodyTypeOf = (id: string) => bodyTypes.find((b) => b.id === id);

/** Cars visible in the current mode: kids see only fully verified cars. */
export const visibleCars = (parent: boolean) => (parent ? cars : cars.filter((c) => c.kidReady));
