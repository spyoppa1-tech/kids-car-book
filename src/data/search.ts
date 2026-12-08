// One searcher per mode, built once: kids search only fully verified cars.
import { makeSearcher, type Searcher } from '../lib/search';
import { visibleCars } from './catalog';

const cache = new Map<boolean, Searcher>();
export function searcherFor(parent: boolean): Searcher {
  let s = cache.get(parent);
  if (!s) cache.set(parent, (s = makeSearcher(visibleCars(parent))));
  return s;
}
