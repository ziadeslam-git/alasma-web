import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';

import type { Store } from '../api/stores-api';
import { StoresView } from './stores-view';

const nav = vi.hoisted(() => ({ replace: vi.fn(), search: '' }));

vi.mock('next/navigation', () => ({
  usePathname: () => '/where-to-find',
  useRouter: () => ({ replace: nav.replace }),
  useSearchParams: () => new URLSearchParams(nav.search),
}));

// Leaflet needs a real browser; the map has its own browser check.
vi.mock('./stores-map-loader', () => ({
  StoresMap: ({ stores }: { stores: readonly Store[] }) => (
    <div data-testid="map">{stores.length}</div>
  ),
}));

const copy = messages.stores;
const make = (id: number, city: string, over: Partial<Store> = {}): Store => ({
  address: `عنوان ${String(id)}`,
  city,
  directionsUrl: null,
  id,
  latitude: 30,
  longitude: 31,
  name: `مكتبة ${String(id)}`,
  openingHours: null,
  phone: null,
  ...over,
});
const STORES = [
  make(1, 'القاهرة', { directionsUrl: 'https://maps.example/1', phone: '0100' }),
  make(2, 'الإسكندرية', { latitude: null, longitude: null }),
];

describe('StoresView', () => {
  it('shows every point with its directions link and the map', () => {
    nav.search = '';
    render(<StoresView result={{ items: STORES, status: 'ok' }} />);

    expect(screen.getByText('مكتبة 1')).toBeInTheDocument();
    expect(screen.getByText('مكتبة 2')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: copy.directions })).toHaveAttribute(
      'href',
      'https://maps.example/1',
    );
    expect(screen.getByTestId('map')).toHaveTextContent('2');
    // Only the point with coordinates can be shown on the map.
    expect(screen.getAllByRole('button', { name: copy.showOnMap })).toHaveLength(1);
  });

  it('filters by the city in the URL and writes the city to the URL when it changes', async () => {
    nav.search = 'city=%D8%A7%D9%84%D9%82%D8%A7%D9%87%D8%B1%D8%A9';
    render(<StoresView result={{ items: STORES, status: 'ok' }} />);

    expect(screen.queryByText('مكتبة 2')).toBeNull();

    await userEvent.selectOptions(screen.getByLabelText(copy.cityLabel), 'الإسكندرية');

    expect(nav.replace).toHaveBeenCalledWith(
      `/where-to-find?city=${encodeURIComponent('الإسكندرية')}`,
      { scroll: false },
    );
  });

  it('says so when there is nothing or the API failed', () => {
    const { rerender } = render(<StoresView result={{ items: [], status: 'empty' }} />);

    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();

    rerender(<StoresView result={{ items: [], status: 'error' }} />);

    expect(screen.getByText(copy.errorTitle)).toBeInTheDocument();
  });
});
