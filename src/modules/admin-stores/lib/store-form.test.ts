import { describe, expect, it } from 'vitest';

import { buildStoreRequest, EMPTY_STORE_FORM, type StoreFormValues } from './store-form';

const MESSAGES = {
  address: 'a',
  city: 'c',
  coordinates: 'k',
  directionsUrl: 'd',
  name: 'n',
  sortOrder: 's',
};
const OK: StoreFormValues = {
  ...EMPTY_STORE_FORM,
  address: ' ش 1 ',
  city: 'القاهرة',
  name: 'مكتبة',
};

describe('buildStoreRequest', () => {
  it('trims, turns empty optional fields into null and keeps the visibility', () => {
    expect(buildStoreRequest(OK, MESSAGES).body).toEqual({
      address: 'ش 1',
      city: 'القاهرة',
      directionsUrl: null,
      isVisible: true,
      latitude: null,
      longitude: null,
      name: 'مكتبة',
      openingHours: null,
      phone: null,
      sortOrder: 0,
    });
  });

  it('requires the name, the city and the address', () => {
    expect(buildStoreRequest(EMPTY_STORE_FORM, MESSAGES).errors).toEqual({
      address: 'a',
      city: 'c',
      name: 'n',
    });
  });

  it('accepts only an https map link', () => {
    expect(
      buildStoreRequest({ ...OK, directionsUrl: 'http://x.test' }, MESSAGES).errors?.directionsUrl,
    ).toBe('d');
    expect(
      buildStoreRequest({ ...OK, directionsUrl: 'https://x.test/m' }, MESSAGES).body?.directionsUrl,
    ).toBe('https://x.test/m');
  });

  it('needs both coordinates, inside their ranges', () => {
    const bad = (latitude: string, longitude: string) =>
      buildStoreRequest({ ...OK, latitude, longitude }, MESSAGES).errors?.coordinates;

    expect(bad('30', '')).toBe('k');
    expect(bad('91', '31')).toBe('k');
    expect(bad('30', '181')).toBe('k');
    expect(bad('abc', '31')).toBe('k');
    expect(
      buildStoreRequest({ ...OK, latitude: '30.05', longitude: '31.2' }, MESSAGES).body,
    ).toMatchObject({
      latitude: 30.05,
      longitude: 31.2,
    });
  });
});
