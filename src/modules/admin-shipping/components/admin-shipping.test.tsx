import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';

import {
  MAX_BULK_ZONES,
  parseMoney,
  parseOptionalDays,
  parseOptionalMoney,
} from '../lib/zone-draft';
import { ShippingZonesPage } from './shipping-zones-page';

const mocks = vi.hoisted(() => ({ permissions: [] as string[] }));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/shipping/zones',
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), prefetch: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(''),
}));

vi.mock('@/modules/auth', async () => {
  const { createBrowserClient } = await import('@/shared/lib/api');

  return {
    getAdminApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
    useAuth: () => ({
      status: 'authenticated',
      user: { features: [], permissions: mocks.permissions, roles: ['Admin'] },
    }),
  };
});

const copy = messages.admin.shipping;
const BULK_LIMIT_TEST_TIMEOUT = 90_000;
const BASE = 'http://localhost/api/v1';
const PROBLEM = { 'Content-Type': 'application/problem+json' };

function zone(id: number, over: Record<string, unknown> = {}) {
  return {
    effectiveFreeShippingThreshold: 500,
    estimatedDays: 2,
    freeShippingThreshold: null,
    id,
    isActive: true,
    nameAr: `محافظة ${id}`,
    nameEn: `Zone ${id}`,
    shippingPrice: 50,
    updatedAt: null,
    ...over,
  };
}

const priceLabel = (id: number) => `${copy.columns.price} محافظة ${id}`;
const daysLabel = (id: number) => `${copy.columns.days} محافظة ${id}`;
const toggleLabel = (id: number) => copy.toggleLabel.replace('{name}', `محافظة ${id}`);

function serveZones(zones: unknown[]) {
  server.use(http.get(`${BASE}/admin/shipping/zones`, () => HttpResponse.json(zones)));
}

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <ShippingZonesPage />
    </ToastProvider>,
  );
}

beforeEach(() => {
  mocks.permissions = ['Shipping.Manage'];
});

describe('zone parsing', () => {
  it('accepts money of 0 or more with at most two decimals, and Arabic digits', () => {
    expect(parseMoney('50')).toBe(50);
    expect(parseMoney('0')).toBe(0);
    expect(parseMoney('12.5')).toBe(12.5);
    expect(parseMoney('٦٠')).toBe(60);
    expect(parseMoney('-5')).toBeNull();
    expect(parseMoney('1.234')).toBeNull();
    expect(parseMoney('')).toBeNull();
    expect(parseMoney('abc')).toBeNull();
  });

  it('treats an empty threshold or days as not set, and a bad one as invalid', () => {
    expect(parseOptionalMoney('')).toBeUndefined();
    expect(parseOptionalMoney('-1')).toBeNull();
    expect(parseOptionalDays('')).toBeUndefined();
    expect(parseOptionalDays('255')).toBe(255);
    expect(parseOptionalDays('256')).toBeNull();
    expect(parseOptionalDays('-1')).toBeNull();
    expect(parseOptionalDays('1.5')).toBeNull();
  });
});

describe('ShippingZonesPage', () => {
  it('lists every governorate, the inactive ones too, with the warning about old orders', async () => {
    serveZones([zone(1), zone(2, { isActive: false })]);
    renderPage();

    expect(await screen.findByText('محافظة 1')).toBeInTheDocument();
    expect(screen.getByText('محافظة 2')).toBeInTheDocument();
    expect(screen.getByText(copy.notice)).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: toggleLabel(2) })).not.toBeChecked();
    expect(screen.queryByRole('region', { name: messages.admin.saveBar.label })).toBeNull();
  });

  it('saves every pending edit in ONE bulk call, with all four fields, then shows the saved values', async () => {
    serveZones([zone(1), zone(2, { estimatedDays: null })]);

    const bodies: unknown[] = [];

    server.use(
      http.put(`${BASE}/admin/shipping/zones/bulk`, async ({ request }) => {
        const body = (await request.json()) as { zones: { id: number }[] };

        bodies.push(body);

        return HttpResponse.json([
          zone(1, { shippingPrice: 75 }),
          zone(2, {
            estimatedDays: 4,
            effectiveFreeShippingThreshold: 900,
            freeShippingThreshold: 900,
          }),
        ]);
      }),
    );
    renderPage();
    await screen.findByText('محافظة 1');

    fireEvent.change(screen.getByLabelText(priceLabel(1)), { target: { value: '75' } });
    fireEvent.change(screen.getByLabelText(daysLabel(2)), { target: { value: '4' } });
    fireEvent.change(screen.getByLabelText(`${copy.columns.threshold} محافظة 2`), {
      target: { value: '900' },
    });

    expect(screen.getByText(copy.pending.replace('{count}', '2'))).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: messages.admin.saveBar.save }));

    await waitFor(() =>
      expect(screen.queryByRole('region', { name: messages.admin.saveBar.label })).toBeNull(),
    );
    expect(bodies).toHaveLength(1);
    expect(bodies[0]).toEqual({
      zones: [
        {
          estimatedDays: 2,
          freeShippingThreshold: null,
          id: 1,
          isActive: true,
          shippingPrice: 75,
        },
        {
          estimatedDays: 4,
          freeShippingThreshold: 900,
          id: 2,
          isActive: true,
          shippingPrice: 50,
        },
      ],
    });
    expect(screen.getByLabelText(priceLabel(1))).toHaveValue('75');
    expect(screen.getByText(copy.saved)).toBeInTheDocument();
  });

  it('keeps every pending edit and shows the error when the bulk call fails', async () => {
    serveZones([zone(1), zone(2)]);
    server.use(
      http.put(`${BASE}/admin/shipping/zones/bulk`, () =>
        HttpResponse.json(
          { status: 500, title: 'x', type: 'about:blank' },
          { headers: PROBLEM, status: 500 },
        ),
      ),
    );
    renderPage();
    await screen.findByText('محافظة 1');

    fireEvent.change(screen.getByLabelText(priceLabel(1)), { target: { value: '75' } });
    fireEvent.change(screen.getByLabelText(daysLabel(2)), { target: { value: '9' } });
    await userEvent.click(screen.getByRole('button', { name: messages.admin.saveBar.save }));

    const alert = await screen.findByText(new RegExp(copy.saveFailed.slice(0, 20)));

    expect(alert).toBeInTheDocument();
    expect(screen.getByLabelText(priceLabel(1))).toHaveValue('75');
    expect(screen.getByLabelText(daysLabel(2))).toHaveValue('9');
    expect(screen.getByText(copy.pending.replace('{count}', '2'))).toBeInTheDocument();
    expect(screen.getByRole('region', { name: messages.admin.saveBar.label })).toBeInTheDocument();
  });

  it('rejects a negative price and never calls the API', async () => {
    serveZones([zone(1)]);

    const bulk = vi.fn();

    server.use(
      http.put(`${BASE}/admin/shipping/zones/bulk`, () => {
        bulk();

        return HttpResponse.json([]);
      }),
    );
    renderPage();
    await screen.findByText('محافظة 1');

    fireEvent.change(screen.getByLabelText(priceLabel(1)), { target: { value: '-5' } });

    expect(screen.getByText(copy.priceInvalid)).toBeInTheDocument();
    expect(screen.getByText(copy.hasErrors)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: messages.admin.saveBar.save }));

    expect(bulk).not.toHaveBeenCalled();
  });

  it(
    'blocks a save of more than 100 edited governorates with a clear message',
    async () => {
      const zones = Array.from({ length: MAX_BULK_ZONES + 1 }, (_, index) => zone(index + 1));
      const bulk = vi.fn();

      serveZones(zones);
      server.use(
        http.put(`${BASE}/admin/shipping/zones/bulk`, () => {
          bulk();

          return HttpResponse.json([]);
        }),
      );
      renderPage();
      await screen.findByText('محافظة 1');

      // one query for the 101 price boxes: a label lookup per edit is what makes this slow, not the page
      const prices = document.querySelectorAll<HTMLInputElement>(
        `input[aria-label^="${copy.columns.price}"]`,
      );

      expect(prices).toHaveLength(zones.length);
      prices.forEach((input) => fireEvent.change(input, { target: { value: '99' } }));

      expect(
        screen.getByText(copy.tooMany.replace('{count}', '101').replace('{max}', '100')),
      ).toBeInTheDocument();

      await userEvent.click(screen.getByRole('button', { name: messages.admin.saveBar.save }));

      expect(bulk).not.toHaveBeenCalled();
      // 101 edits re-render 101 rows each time (a real list has about 27 governorates), so the parallel full run needs room
    },
    BULK_LIMIT_TEST_TIMEOUT,
  );

  it('asks before deactivating a governorate, and only a confirm makes it a pending edit', async () => {
    serveZones([zone(1)]);

    const bodies: { zones: { isActive: boolean }[] }[] = [];

    server.use(
      http.put(`${BASE}/admin/shipping/zones/bulk`, async ({ request }) => {
        bodies.push((await request.json()) as { zones: { isActive: boolean }[] });

        return HttpResponse.json([zone(1, { isActive: false })]);
      }),
    );
    renderPage();
    await screen.findByText('محافظة 1');

    await userEvent.click(screen.getByRole('switch', { name: toggleLabel(1) }));

    const dialog = await screen.findByRole('alertdialog');

    expect(
      within(dialog).getByText(copy.deactivateTitle.replace('{name}', 'محافظة 1')),
    ).toBeVisible();

    await userEvent.click(
      within(dialog).getByRole('button', { name: messages.admin.confirm.cancel }),
    );

    expect(screen.getByRole('switch', { name: toggleLabel(1) })).toBeChecked();
    expect(screen.queryByRole('region', { name: messages.admin.saveBar.label })).toBeNull();

    await userEvent.click(screen.getByRole('switch', { name: toggleLabel(1) }));
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.deactivateConfirm,
      }),
    );

    expect(screen.getByRole('switch', { name: toggleLabel(1) })).not.toBeChecked();

    await userEvent.click(screen.getByRole('button', { name: messages.admin.saveBar.save }));
    await waitFor(() => expect(bodies).toHaveLength(1));

    expect(bodies[0]?.zones[0]?.isActive).toBe(false);
  });

  it('reactivating a governorate needs no confirmation', async () => {
    serveZones([zone(1, { isActive: false })]);
    renderPage();
    await screen.findByText('محافظة 1');

    await userEvent.click(screen.getByRole('switch', { name: toggleLabel(1) }));

    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(screen.getByRole('switch', { name: toggleLabel(1) })).toBeChecked();
  });

  it('drops the pending edit when the value is typed back to what the server holds', async () => {
    serveZones([zone(1)]);
    renderPage();
    await screen.findByText('محافظة 1');

    fireEvent.change(screen.getByLabelText(priceLabel(1)), { target: { value: '80' } });
    expect(screen.getByRole('region', { name: messages.admin.saveBar.label })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(priceLabel(1)), { target: { value: '50' } });
    expect(screen.queryByRole('region', { name: messages.admin.saveBar.label })).toBeNull();
  });

  it('shows the 403 screen and loads nothing without Shipping.Manage', () => {
    mocks.permissions = ['Orders.View'];

    const list = vi.fn();

    server.use(
      http.get(`${BASE}/admin/shipping/zones`, () => {
        list();

        return HttpResponse.json([]);
      }),
    );
    renderPage();

    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.getByText(messages.admin.forbidden.title)).toBeInTheDocument();
    expect(list).not.toHaveBeenCalled();
  });

  it('shows an error with a retry that loads the list again', async () => {
    server.use(
      http.get(`${BASE}/admin/shipping/zones`, () => HttpResponse.json({}, { status: 500 })),
    );
    renderPage();

    const retry = await screen.findByRole('button', { name: messages.admin.table.retry });

    serveZones([zone(1)]);
    await userEvent.click(retry);

    expect(await screen.findByText('محافظة 1')).toBeInTheDocument();
  });

  it('shows the empty state for no governorates', async () => {
    serveZones([]);
    renderPage();

    expect(await screen.findByText(messages.admin.table.emptyTitle)).toBeInTheDocument();
  });
});
