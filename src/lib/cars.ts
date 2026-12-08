// Flattens brand files into one list of cars. No browser or build-tool code here, so tests can use it.
import { isKidReady } from './kidReady';
import type { Brand, Car } from './types';

export function buildCars(brands: Brand[]): Car[] {
  return brands.flatMap((brand) =>
    brand.models.flatMap((model) =>
      model.generations.flatMap((generation) =>
        generation.variants.map((variant) => ({
          id: variant.id,
          brand,
          model,
          generation,
          variant,
          kidReady: isKidReady(variant),
          nameKo: model.nameKo,
          nameEn: model.nameEn,
        })),
      ),
    ),
  );
}
