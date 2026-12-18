import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { server } from '@/mocks/server';

import { getStores } from './stores-api';

const ORIGIN = 'http://api.test';
const STORE = {
  address: 'ش 1',
  city: 'القاهرة',
  directionsUrl: null,
  id: 1,
  latitude: 30,
  longitude: 31,
  name: 'مكتبة',
  openingHours: null,
  phone: null,
};

describe('getStores', () => {
  it('returns the stores, empty, or error', async () => {
    server.use(http.get(`${ORIGIN}/api/v1/stores`, () => HttpResponse.json([STORE])));
    expect(await getStores({ origin: ORIGIN })).toEqual({ items: [STORE], status: 'ok' });

    server.use(http.get(`${ORIGIN}/api/v1/stores`, () => HttpResponse.json([])));
    expect(await getStores({ origin: ORIGIN })).toEqual({ items: [], status: 'empty' });

    server.use(http.get(`${ORIGIN}/api/v1/stores`, () => HttpResponse.json({}, { status: 500 })));
    expect(await getStores({ origin: ORIGIN })).toEqual({ items: [], status: 'error' });
  });
});
