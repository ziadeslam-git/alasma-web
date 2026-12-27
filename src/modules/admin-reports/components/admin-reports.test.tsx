import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { formatMoney } from '@/shared/lib/format';
import { axe } from '@/test/axe';
import { ToastProvider } from '@/shared/ui/toast';

import { daysInclusive, rangeProblem } from '../lib/reports';
import { ReportsPage } from './reports-page';

const mocks = vi.hoisted(() => ({
  features: [] as { isEnabled: boolean; key: string }[],
  permissions: [] as string[],
  search: '',
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/reports',
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), prefetch: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(mocks.search),
}));

vi.mock('@/modules/auth', async () => {
  const { createBrowserClient } = await import('@/shared/lib/api');

  return {
    getAdminApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
    getAdminDownloadApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
    useAuth: () => ({
      status: 'authenticated',
      user: { features: mocks.features, permissions: mocks.permissions, roles: ['Admin'] },
    }),
  };
});

const copy = messages.admin.reportsPage;
const BASE = 'http://localhost/api/v1/admin/reports';
const PROBLEM = { 'Content-Type': 'application/problem+json' };
const DASHBOARD = { isEnabled: true, key: 'Reports.Dashboard' };
const EXPORT = { isEnabled: true, key: 'Reports.Export' };
const STAMP = '2026-12-01 10:15';

function json(rows: unknown[], totals: Record<string, unknown>) {
  return HttpResponse.json({ generatedAtCairo: STAMP, rows, totals });
}

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <ReportsPage />
    </ToastProvider>,
  );
}

describe('admin reports', () => {
  beforeEach(() => {
    mocks.features = [DASHBOARD];
    mocks.permissions = ['Reports.View'];
    mocks.search = 'report=sales&from=2026-11-01&to=2026-11-30&groupBy=day';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('counts a period inclusively and refuses more than 366 days', () => {
    expect(daysInclusive('2026-11-01', '2026-11-30')).toBe(30);
    expect(rangeProblem('2026-11-01', '2026-11-30')).toBeNull();
    expect(rangeProblem('2025-01-01', '2026-06-01')).toBe('tooLong');
    expect(rangeProblem('2026-11-30', '2026-11-01')).toBe('order');
    expect(rangeProblem('', '2026-11-01')).toBe('required');
  });

  it('shows the sales rows and the totals the API sent, without adding anything up', async () => {
    let seen = '';

    server.use(
      http.get(`${BASE}/sales`, ({ request }) => {
        seen = new URL(request.url).search;

        return json(
          [
            { gross: 100, label: '2026-11-01', net: 90, orders: 1, units: 2, discounts: 10 },
            { gross: 200, label: '2026-11-02', net: 180, orders: 2, units: 3, discounts: 20 },
          ],
          { discounts: 31, gross: 301, net: 271, orders: 4, units: 6 },
        );
      }),
    );
    renderPage();

    expect(await screen.findByText('2026-11-02')).toBeInTheDocument();
    expect(seen).toContain('from=2026-11-01');
    expect(seen).toContain('to=2026-11-30');
    expect(seen).toContain('groupBy=day');
    expect(seen).toContain('format=json');

    const footer = within(screen.getAllByRole('rowgroup').at(-1) as HTMLElement);

    expect(footer.getByText(formatMoney(271))).toBeInTheDocument();
    expect(footer.getByText(formatMoney(301))).toBeInTheDocument();
    expect(screen.getByText(copy.definitions.sales)).toBeInTheDocument();
  });

  it('shows the inventory report and sends no period', async () => {
    mocks.search = 'report=inventory';

    let seen = '';

    server.use(
      http.get(`${BASE}/inventory`, ({ request }) => {
        seen = new URL(request.url).search;

        return json(
          [
            {
              available: 3,
              isLow: true,
              movementIn30Days: 5,
              movementOut30Days: 4,
              reserved: 2,
              stock: 5,
              threshold: 4,
              title: 'Hidden book',
            },
          ],
          {
            available: 3,
            books: 1,
            lowBooks: 1,
            movementIn30Days: 5,
            movementOut30Days: 4,
            reserved: 2,
            stock: 5,
          },
        );
      }),
    );
    renderPage();

    expect(await screen.findByText('Hidden book')).toBeInTheDocument();
    expect(seen).not.toContain('from=');
    expect(seen).not.toContain('groupBy');
  });

  it('shows the orders report grouped by zone', async () => {
    mocks.search = 'report=orders&from=2026-11-01&to=2026-11-30&groupBy=zone';

    let seen = '';

    server.use(
      http.get(`${BASE}/orders`, ({ request }) => {
        seen = new URL(request.url).search;

        return json([{ key: 'Cairo', orders: 7, totalAmount: 700.5 }], {
          orders: 7,
          totalAmount: 700.5,
        });
      }),
    );
    renderPage();

    expect(await screen.findByText('Cairo')).toBeInTheDocument();
    expect(seen).toContain('groupBy=zone');
    expect(screen.getAllByText(formatMoney(700.5)).length).toBeGreaterThan(0);
  });

  it('shows the coupons report', async () => {
    mocks.search = 'report=coupons&from=2026-11-01&to=2026-11-30';
    server.use(
      http.get(`${BASE}/coupons`, () =>
        json([{ code: 'WELCOME10', ordersTotal: 500, totalDiscount: 50, usages: 5 }], {
          ordersTotal: 500,
          totalDiscount: 50,
          usages: 5,
        }),
      ),
    );
    renderPage();

    expect(await screen.findByText('WELCOME10')).toBeInTheDocument();
  });

  it('shows the package requests report', async () => {
    mocks.search = 'report=package-requests&from=2026-11-01&to=2026-11-30';
    server.use(
      http.get(`${BASE}/package-requests`, () =>
        json(
          [
            {
              createdAtCairo: '2026-11-03 09:00',
              customerName: 'Mona',
              packageName: 'Gold',
              reference: 'PR-1',
              status: 'Pending',
            },
          ],
          { byStatus: [{ count: 1, status: 'Pending' }], total: 1 },
        ),
      ),
    );
    renderPage();

    expect(await screen.findByText('PR-1')).toBeInTheDocument();
    expect(screen.getByText('Mona')).toBeInTheDocument();
  });

  it('explains a period over 366 days and sends no request', async () => {
    mocks.search = 'report=sales&from=2025-01-01&to=2026-06-01&groupBy=day';

    let calls = 0;

    server.use(
      http.get(`${BASE}/sales`, () => {
        calls += 1;

        return json([], {});
      }),
    );
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent(copy.filters.rangeTooLong);
    expect(calls).toBe(0);
  });

  it('disables both exports with the hint while Reports.Export is off', async () => {
    server.use(http.get(`${BASE}/sales`, () => json([], { net: 0 })));
    renderPage();

    expect(screen.getByRole('button', { name: copy.export.csv })).toBeDisabled();
    expect(screen.getByRole('button', { name: copy.export.print })).toBeDisabled();
    expect(screen.getByText(copy.export.disabledHint)).toBeInTheDocument();
    await screen.findByText(copy.empty);
  });

  it('names the CSV file from the Content-Disposition header', async () => {
    mocks.features = [DASHBOARD, EXPORT];

    let asked = '';
    const names: string[] = [];

    server.use(
      http.get(`${BASE}/sales`, ({ request }) => {
        const format = new URL(request.url).searchParams.get('format');

        if (format === 'csv') {
          asked = format;

          return new HttpResponse('﻿a,b', {
            headers: {
              'Content-Disposition': 'attachment; filename="sales-2026-11-01_2026-11-30.csv"',
              'Content-Type': 'text/csv',
            },
          });
        }

        return json([], { net: 0 });
      }),
    );
    URL.createObjectURL = vi.fn(() => 'blob:x');
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      names.push(this.download);
    });
    renderPage();
    await screen.findByText(copy.empty);
    await userEvent.click(screen.getByRole('button', { name: copy.export.csv }));

    await waitFor(() => expect(names).toEqual(['sales-2026-11-01_2026-11-30.csv']));
    expect(asked).toBe('csv');
  });

  it('shows the hint when the API answers 403 feature_disabled', async () => {
    mocks.features = [DASHBOARD, EXPORT];
    server.use(
      http.get(`${BASE}/sales`, ({ request }) =>
        new URL(request.url).searchParams.get('format') === 'csv'
          ? HttpResponse.json(
              { code: 'feature_disabled', status: 403, title: 'x', type: 'x' },
              { headers: PROBLEM, status: 403 },
            )
          : json([], { net: 0 }),
      ),
    );
    renderPage();
    await screen.findByText(copy.empty);
    await userEvent.click(screen.getByRole('button', { name: copy.export.csv }));

    const toast = await screen.findByRole('alert');

    expect(toast).toHaveTextContent(copy.export.disabledHint);
  });

  it('shows the 403 screen without Reports.View and the flag screen with the flag off', async () => {
    mocks.permissions = ['Orders.View'];

    const first = renderPage();

    await waitFor(() => expect(screen.queryByText(copy.title)).not.toBeInTheDocument());
    first.unmount();

    mocks.permissions = ['Reports.View'];
    mocks.features = [];
    renderPage();

    expect(await screen.findByText(copy.flagOff)).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    server.use(
      http.get(`${BASE}/sales`, () =>
        json([{ gross: 1, label: '2026-11-01', net: 1, orders: 1, units: 1, discounts: 0 }], {
          discounts: 0,
          gross: 1,
          net: 1,
          orders: 1,
          units: 1,
        }),
      ),
    );

    const { container } = renderPage();

    await screen.findByText('2026-11-01');
    expect(await axe(container)).toHaveNoViolations();
  });
});
