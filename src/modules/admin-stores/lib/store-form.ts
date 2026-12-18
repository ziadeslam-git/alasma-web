import type { AdminStore, StoreRequest } from '../api/stores-admin-api';

export type StoreFormValues = {
  address: string;
  city: string;
  directionsUrl: string;
  isVisible: boolean;
  latitude: string;
  longitude: string;
  name: string;
  openingHours: string;
  phone: string;
  sortOrder: string;
};

export type StoreFormErrors = Partial<
  Record<'address' | 'city' | 'coordinates' | 'directionsUrl' | 'name' | 'sortOrder', string>
>;

export const EMPTY_STORE_FORM: StoreFormValues = {
  address: '',
  city: '',
  directionsUrl: '',
  isVisible: true,
  latitude: '',
  longitude: '',
  name: '',
  openingHours: '',
  phone: '',
  sortOrder: '0',
};

export function toStoreFormValues(store: AdminStore): StoreFormValues {
  return {
    address: store.address,
    city: store.city,
    directionsUrl: store.directionsUrl ?? '',
    isVisible: store.isVisible,
    latitude: store.latitude === null ? '' : String(store.latitude),
    longitude: store.longitude === null ? '' : String(store.longitude),
    name: store.name,
    openingHours: store.openingHours ?? '',
    phone: store.phone ?? '',
    sortOrder: String(store.sortOrder),
  };
}

const orNull = (value: string) => value.trim() || null;

const isHttps = (value: string) => {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
};

// The contract's rules: name, city and address are required, the map link is https, and the two coordinates come
// together inside their ranges. The server checks again; this only saves a round trip.
export function buildStoreRequest(
  values: StoreFormValues,
  messages: Record<keyof StoreFormErrors, string>,
): { body: StoreRequest; errors: null } | { body: null; errors: StoreFormErrors } {
  const errors: StoreFormErrors = {};
  const lat = values.latitude.trim();
  const lng = values.longitude.trim();
  const sortOrder = Number(values.sortOrder.trim() || '0');

  if (!values.name.trim()) errors.name = messages.name;
  if (!values.city.trim()) errors.city = messages.city;
  if (!values.address.trim()) errors.address = messages.address;
  if (values.directionsUrl.trim() && !isHttps(values.directionsUrl.trim())) {
    errors.directionsUrl = messages.directionsUrl;
  }
  if (!Number.isInteger(sortOrder)) errors.sortOrder = messages.sortOrder;

  const latitude = lat === '' ? null : Number(lat);
  const longitude = lng === '' ? null : Number(lng);
  const isBad =
    (latitude === null) !== (longitude === null) ||
    (latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) ||
    (longitude !== null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180));

  if (isBad) errors.coordinates = messages.coordinates;

  if (Object.keys(errors).length > 0) return { body: null, errors };

  return {
    body: {
      address: values.address.trim(),
      city: values.city.trim(),
      directionsUrl: orNull(values.directionsUrl),
      isVisible: values.isVisible,
      latitude,
      longitude,
      name: values.name.trim(),
      openingHours: orNull(values.openingHours),
      phone: orNull(values.phone),
      sortOrder,
    },
    errors: null,
  };
}
