import { describe, expect, it } from 'vitest';

import type { Store } from '../api/stores-api';
import { citiesOf, filterByCity, hasCoordinates } from './store-filter';

const make = (id: number, city: string, latitude: number | null = 30): Store => ({
  address: 'x',
  city,
  directionsUrl: null,
  id,
  latitude,
  longitude: latitude === null ? null : 31,
  name: `s${String(id)}`,
  openingHours: null,
  phone: null,
});
const STORES = [make(1, 'القاهرة'), make(2, 'الإسكندرية', null), make(3, 'القاهرة')];

describe('store filter', () => {
  it('lists each city once', () => {
    expect(citiesOf(STORES)).toEqual(['القاهرة', 'الإسكندرية']);
  });

  it('filters by a known city and shows everything for an unknown or empty one', () => {
    expect(filterByCity(STORES, 'القاهرة').map((s) => s.id)).toEqual([1, 3]);
    expect(filterByCity(STORES, 'غير موجودة')).toHaveLength(3);
    expect(filterByCity(STORES, null)).toHaveLength(3);
  });

  it('puts a point on the map only with both coordinates', () => {
    expect(hasCoordinates(STORES[0] as Store)).toBe(true);
    expect(hasCoordinates(STORES[1] as Store)).toBe(false);
  });
});
