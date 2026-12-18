import type { Store } from '../api/stores-api';

export const CITY_PARAM = 'city';

// The cities that really have a point of sale, each once, in the order they first appear.
export function citiesOf(stores: readonly Store[]): string[] {
  return [...new Set(stores.map((store) => store.city))];
}

// An unknown city in the URL shows everything, like «كل المدن».
export function filterByCity(stores: readonly Store[], city: string | null): readonly Store[] {
  if (!city || !citiesOf(stores).includes(city)) return stores;

  return stores.filter((store) => store.city === city);
}

export type MappedStore = Store & { latitude: number; longitude: number };

// A point can sit on the map only when it has both coordinates.
export function hasCoordinates(store: Store): store is MappedStore {
  return store.latitude !== null && store.longitude !== null;
}
