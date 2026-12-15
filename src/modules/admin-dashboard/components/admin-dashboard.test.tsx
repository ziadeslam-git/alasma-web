import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, type JsonBodyType } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { formatDateTime, formatMoney, formatNumber } from '@/shared/lib/format';
import { axe } from '@/test/axe';

import { parseRange } from '../lib/range';
import { DashboardPage } from './dashboard-page';

const mocks = vi.hoisted(() => ({
  features: [] as { isEnabled: boolean; key: string }[],
  params: '',
  permissions: [] as string[],
  replace: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin',
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), prefetch: vi.fn(), replace: mocks.replace }),
  useSearchParams: () => new URLSearchParams(mocks.params),
}));

vi.mock('@/modules/auth', async () => {
  const { createBrowserClient } = await import('@/shared/lib/api');

  return {
    getAdminApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
    useAuth: () => ({
      status: 'authenticated',
      user: { features: mocks.features, permissions: mocks.permissions, roles: ['SuperAdmin'] },
    }),
  };
});

const copy = messages.admin.dashboard;
const BASE = 'http://localhost/api/v1/admin/dashboard';
const GENERATED_AT = '2026-12-01T10:30:00Z';
const FLAG_ON = { isEnabled: true, key: 'Reports.Dashboard' };
const ALL_PERMISSIONS = [
  'Dashboard.View',
  'Orders.View',
  'Payments.Review',
  'Alerts.View',
  'Books.Edit',
  'PackageRequests.Manage',
];
const ALL_FEATURES = [
  FLAG_ON,
  { isEnabled: true, key: 'Orders.Alerts' },
  { isEnabled: true, key: 'Publishing.ManuscriptRequests' },
];

const SUMMARY = {
  generatedAt: GENERATED_AT,
  lowStockBooks: 9,
  month: { orders: 120, revenueExpected: 8000, revenueRealized: 45000 },
  newPackageRequests: 4,
  openAlertsCount: 2,
  pendingBookRequests: 5,
  pendingPaymentReviews: 3,
  booksSold: 61,
  monthlySalesGoal: 90000,
  newCustomers: 17,
  previousMonthRevenueRealized: 39000,
  revenueByPaymentMethod: [{ method: 'CashOnDelivery', revenue: 31000 }],
  today: { orders: 7, revenueExpected: 300, revenueRealized: 1250 },
};
const SALES = [
  { bucket: '2026-11-29', orders: 0, revenueRealized: 0 },
  { bucket: '2026-11-30', orders: 2, revenueRealized: 400 },
  { bucket: '2026-12-01', orders: 5, revenueRealized: 800 },
];
const STATUSES = [
  { count: 4, status: 'PendingPayment' },
  { count: 2, status: 'PaymentReview' },
  { count: 0, status: 'Confirmed' },
  { count: 1, status: 'Preparing' },
  { count: 1, status: 'Shipped' },
  { count: 3, status: 'Delivered' },
  { count: 0, status: 'Cancelled' },
];
const TOP = [
  { bookId: 11, quantity: 30, revenue: 1500, title: 'First book' },
  { bookId: 12, quantity: 12, revenue: 600, title: 'Second book' },
];

const ORDERS = {
  items: [
    {
      createdAt: '2026-12-01T09:00:00Z',
      expiresAt: null,
      governorate: 'Cairo',
      itemsCount: 3,
      orderId: '11111111-1111-4111-8111-111111111111',
      orderNumber: 'ORD-10482',
      paymentMethod: 'CashOnDelivery',
      phone: '01000000000',
      recipientName: 'Sara Ali',
      status: 'Delivered',
      total: 320,
    },
    {
      createdAt: '2026-11-30T09:00:00Z',
      expiresAt: null,
      governorate: 'Giza',
      itemsCount: 1,
      orderId: '22222222-2222-4222-8222-222222222222',
      orderNumber: 'ORD-10481',
      paymentMethod: 'CashOnDelivery',
      phone: '01000000001',
      recipientName: 'Omar Hassan',
      status: 'PendingPayment',
      total: 95,
    },
  ],
  page: 1,
  pageSize: 5,
  totalCount: 2,
};
const LOW_STOCK = {
  items: [
    { id: 5, stockQuantity: 4, title: 'Shadow tales' },
    { id: 6, stockQuantity: 7, title: 'Ink city' },
  ],
  page: 1,
  pageSize: 2,
  totalCount: 2,
};

const queries: string[] = [];
const orderQueries: string[] = [];

type Served = 'low' | 'orders' | 'sales' | 'status' | 'summary' | 'top';

function serve(over: Partial<Record<Served, JsonBodyType>> = {}) {
  const data = {
    low: LOW_STOCK,
    orders: ORDERS,
    sales: SALES,
    status: STATUSES,
    summary: SUMMARY,
    top: TOP,
    ...over,
  };

  server.use(
    http.get('http://localhost/api/v1/admin/orders', ({ request }) => {
      orderQueries.push(new URL(request.url).search);

      return HttpResponse.json(data.orders);
    }),
    http.get('http://localhost/api/v1/admin/books', () => HttpResponse.json(data.low)),
    http.get(`${BASE}/summary`, () => HttpResponse.json(data.summary)),
    http.get(`${BASE}/sales-chart`, ({ request }) => {
      queries.push(new URL(request.url).search);

      return HttpResponse.json(data.sales);
    }),
    http.get(`${BASE}/orders-by-status`, () => HttpResponse.json(data.status)),
    http.get(`${BASE}/top-books`, () => HttpResponse.json(data.top)),
  );
}

const region = (name: string) => screen.getByRole('region', { name });

describe('admin dashboard', () => {
  beforeEach(() => {
    mocks.features = ALL_FEATURES;
    mocks.params = '';
    mocks.permissions = ALL_PERMISSIONS;
    mocks.replace.mockClear();
    queries.length = 0;
    orderQueries.length = 0;
  });

  it('falls back to 30d for a missing or unknown range', () => {
    expect(parseRange(null)).toBe('30d');
    expect(parseRange('1y')).toBe('30d');
    expect(parseRange('12m')).toBe('12m');
  });

  it('shows the numbers of today and this month exactly as the API sent them', async () => {
    serve();
    render(<DashboardPage />);

    const today = await screen.findByRole('region', { name: copy.periods.today });
    const balance = region(copy.balance.title);

    expect(within(today).getByText(formatNumber(7))).toBeInTheDocument();
    expect(within(today).getByText(formatMoney(1250))).toBeInTheDocument();
    expect(within(balance).getByText(formatMoney(45000))).toBeInTheDocument();
    expect(within(balance).getByText(formatMoney(8000))).toBeInTheDocument();
    expect(within(today).getByText(copy.kpis.books)).toBeInTheDocument();
    expect(within(today).getByText('61')).toBeInTheDocument();
    expect(within(today).getByText(copy.kpis.customers)).toBeInTheDocument();
    expect(within(today).getByText('17')).toBeInTheDocument();
    expect(
      screen.getByText(copy.lastUpdated.replace('{time}', formatDateTime(GENERATED_AT))),
    ).toBeInTheDocument();
  });

  it('shows the month figures the API sends, with a dash for a payment method it left out', async () => {
    serve();
    render(<DashboardPage />);

    const balance = await screen.findByRole('region', { name: copy.balance.title });
    const payments = await within(balance).findByRole('group', {
      name: copy.balance.paymentsTitle,
    });
    const goal = region(copy.balance.goalTitle);

    for (const name of Object.values(copy.balance.paymentMethods)) {
      expect(within(payments).getByText(name)).toBeInTheDocument();
    }
    expect(within(payments).getAllByText('—')).toHaveLength(1);
    expect(within(balance).getByText(copy.balance.deltaNote)).toBeInTheDocument();
    expect(within(balance).getByText(formatMoney(39000))).toBeInTheDocument();
    expect(within(balance).getByText(formatMoney(31000))).toBeInTheDocument();
    expect(within(goal).getByText(formatMoney(45000))).toBeInTheDocument();
    expect(within(goal).getByText(formatMoney(90000))).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: copy.lowStock.restock })).toBeDisabled();
  });

  it('defines realized and expected revenue in a tooltip the button points to', async () => {
    serve();
    render(<DashboardPage />);

    const balance = await screen.findByRole('region', { name: copy.balance.title });
    // The region shows before its numbers: wait for the first button.
    const realized = await within(balance).findByRole('button', {
      name: copy.definitionLabel.replace('{name}', copy.metrics.revenueRealized),
    });
    const expected = within(balance).getByRole('button', {
      name: copy.definitionLabel.replace('{name}', copy.metrics.revenueExpected),
    });
    const tip = document.getElementById(realized.getAttribute('aria-describedby') ?? '');
    const expectedTip = document.getElementById(expected.getAttribute('aria-describedby') ?? '');

    expect(tip).toHaveTextContent(copy.definitions.revenueRealized);
    expect(expectedTip).toHaveTextContent(copy.definitions.revenueExpected);
    expect(tip).toHaveAttribute('role', 'tooltip');
    expect(copy.definitions.revenueRealized).not.toBe(copy.definitions.revenueExpected);
  });

  it('shows the action cards the user may open and keeps unbuilt pages inert', async () => {
    serve();
    render(<DashboardPage />);

    const actions = await screen.findByRole('region', { name: copy.actionsTitle });

    await waitFor(() => expect(within(actions).getByText(formatNumber(9))).toBeInTheDocument());

    const links = within(actions)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'));

    expect(links).toEqual([
      '/admin/payments',
      '/admin/alerts',
      '/admin/books?view=lowStock',
      '/admin/publishing-requests',
    ]);
    expect(within(actions).queryAllByText(copy.actionSoon)).toHaveLength(0);
    expect(within(actions).getByText(formatNumber(2))).toBeInTheDocument();
    expect(within(actions).getByText(formatNumber(4))).toBeInTheDocument();
  });

  it('hides the cards whose permission or flag is missing', async () => {
    mocks.permissions = ['Dashboard.View', 'Payments.Review', 'Alerts.View'];
    mocks.features = [FLAG_ON];
    serve();
    render(<DashboardPage />);

    const actions = await screen.findByRole('region', { name: copy.actionsTitle });

    // Wait for the loaded cards, so the null checks below do not pass on the skeleton.
    expect(
      await within(actions).findByText(copy.actions.pendingPaymentReviews),
    ).toBeInTheDocument();
    // Alerts.View is granted but the Orders.Alerts flag is off, so the card is hidden too.
    expect(within(actions).queryByText(copy.actions.openAlertsCount)).toBeNull();
    expect(within(actions).queryByText(copy.actions.lowStockBooks)).toBeNull();
    expect(within(actions).queryByText(copy.actions.newPackageRequests)).toBeNull();
  });

  it('shows the pending book requests to the owner and links to the review page', async () => {
    mocks.permissions = ['Dashboard.View', 'Roles.Manage'];
    serve();
    render(<DashboardPage />);

    const actions = await screen.findByRole('region', { name: copy.actionsTitle });
    const card = await within(actions).findByText(copy.actions.pendingBookRequests);

    expect(card.closest('a')).toHaveAttribute('href', '/admin/book-requests');
    expect(within(actions).getByText('5')).toBeInTheDocument();
  });

  it('hides the book requests card when the API sends no count', async () => {
    mocks.permissions = ['Dashboard.View', 'Roles.Manage', 'Payments.Review'];
    serve({ summary: { ...SUMMARY, pendingBookRequests: null } });
    render(<DashboardPage />);

    const actions = await screen.findByRole('region', { name: copy.actionsTitle });

    expect(
      await within(actions).findByText(copy.actions.pendingPaymentReviews),
    ).toBeInTheDocument();
    expect(within(actions).queryByText(copy.actions.pendingBookRequests)).toBeNull();
  });

  it('hides the alerts card when the API sends no count', async () => {
    serve({ summary: { ...SUMMARY, openAlertsCount: null } });
    render(<DashboardPage />);

    const actions = await screen.findByRole('region', { name: copy.actionsTitle });

    expect(
      await within(actions).findByText(copy.actions.pendingPaymentReviews),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(within(actions).queryByText(copy.actions.openAlertsCount)).toBeNull(),
    );
  });

  it('draws one bar per bucket, zero buckets included, with a table for screen readers', async () => {
    serve();
    render(<DashboardPage />);

    const chart = await screen.findByRole('img', {
      name: copy.salesChartLabel.replace('{range}', copy.ranges['30d']),
    });
    const heights = [...chart.querySelectorAll('[class*="barA"]')].map(
      (bar) => (bar as HTMLElement).style.blockSize,
    );
    const table = screen.getByRole('table', { name: copy.salesTableLabel });

    expect(heights).toEqual(['0%', '50%', '100%']);
    expect(within(table).getAllByRole('row')).toHaveLength(4);
    expect(within(table).getAllByText(formatMoney(0))).toHaveLength(1);
    expect(within(table).getByText(formatMoney(800))).toBeInTheDocument();
  });

  it('shows one bar per status, as long as its count is to the highest count', async () => {
    serve();
    render(<DashboardPage />);

    const list = await screen.findByRole('list', { name: copy.statusChartLabel });
    const rows = within(list).getAllByRole('listitem');
    const fills = rows.map((row) => row.querySelector('[class*="barFill"]'));
    const widths = fills.map((fill) => (fill as HTMLElement).style.inlineSize);

    expect(rows).toHaveLength(7);
    expect(widths).toEqual(['100%', '50%', '0%', '25%', '25%', '75%', '0%']);
    expect(within(rows[0] as HTMLElement).getByText(messages.admin.status.order.PendingPayment));
    expect(within(rows[0] as HTMLElement).getByText(formatNumber(4))).toBeInTheDocument();
  });

  it('lists the top books and shows an empty state when there are none', async () => {
    serve();

    const { unmount } = render(<DashboardPage />);
    const table = await screen.findByRole('table', { name: copy.topTitle });

    expect(within(table).getByText('First book')).toBeInTheDocument();
    expect(within(table).getByText(formatMoney(600))).toBeInTheDocument();
    unmount();

    serve({ top: [] });
    render(<DashboardPage />);

    expect(await screen.findByText(copy.topEmptyTitle)).toBeInTheDocument();
  });

  it('shows zeros for a new store', async () => {
    serve({
      sales: SALES.map((point) => ({ ...point, orders: 0, revenueRealized: 0 })),
      status: STATUSES.map((row) => ({ ...row, count: 0 })),
      summary: {
        ...SUMMARY,
        lowStockBooks: 0,
        month: { orders: 0, revenueExpected: 0, revenueRealized: 0 },
        newPackageRequests: 0,
        openAlertsCount: 0,
        pendingPaymentReviews: 0,
        today: { orders: 0, revenueExpected: 0, revenueRealized: 0 },
      },
      top: [],
    });
    render(<DashboardPage />);

    const today = await screen.findByRole('region', { name: copy.periods.today });

    // The regions render at once with a skeleton; wait for the numbers, not only the region.
    expect(await within(region(copy.balance.title)).findAllByText(formatMoney(0))).toHaveLength(2);
    expect(await within(today).findByText(formatMoney(0))).toBeInTheDocument();
    expect(within(today).getByText(formatNumber(0))).toBeInTheDocument();
    expect(await screen.findByText(copy.topEmptyTitle)).toBeInTheDocument();
  });

  it('keeps the page working when one card fails, and retries only that card', async () => {
    serve();

    let attempts = 0;

    server.use(
      http.get(`${BASE}/sales-chart`, () => {
        attempts += 1;

        return attempts === 1 ? HttpResponse.error() : HttpResponse.json(SALES);
      }),
    );
    render(<DashboardPage />);

    const sales = await screen.findByRole('region', { name: copy.revenues.title });
    const retry = await within(sales).findByRole('button', { name: messages.admin.table.retry });

    expect(within(region(copy.periods.today)).getByText(formatNumber(7))).toBeInTheDocument();
    expect(await screen.findByRole('table', { name: copy.topTitle })).toBeInTheDocument();
    await userEvent.click(retry);

    expect(
      await screen.findByRole('img', {
        name: copy.salesChartLabel.replace('{range}', copy.ranges['30d']),
      }),
    ).toBeInTheDocument();
    expect(attempts).toBe(2);
  });

  it('reads the range from the URL, asks for it and writes a new one with replace', async () => {
    mocks.params = 'range=90d';
    serve();
    render(<DashboardPage />);

    await screen.findByRole('img', {
      name: copy.salesChartLabel.replace('{range}', copy.ranges['90d']),
    });
    expect(queries).toContain('?range=90d');

    await userEvent.click(screen.getByRole('button', { name: copy.ranges['12m'] }));

    expect(mocks.replace).toHaveBeenLastCalledWith('/admin?range=12m', { scroll: false });
    expect(screen.getByRole('button', { name: copy.ranges['90d'] })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('refreshes by hand only: one request more per press and nothing in between', async () => {
    let summaryCalls = 0;

    serve();
    server.use(
      http.get(`${BASE}/summary`, () => {
        summaryCalls += 1;

        return HttpResponse.json(SUMMARY);
      }),
    );
    render(<DashboardPage />);
    await screen.findByRole('region', { name: copy.periods.today });
    await screen.findByText(copy.lastUpdated.replace('{time}', formatDateTime(GENERATED_AT)));
    expect(summaryCalls).toBe(1);

    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(summaryCalls).toBe(1);

    await userEvent.click(screen.getByRole('button', { name: copy.refresh }));
    await waitFor(() => expect(summaryCalls).toBe(2));
  });

  it('shows the order shortcuts to an Admin without Dashboard.View and never calls the API', async () => {
    mocks.permissions = ['Orders.View'];
    mocks.features = [];

    let calls = 0;

    server.use(
      http.get(`${BASE}/*`, () => {
        calls += 1;

        return HttpResponse.json([]);
      }),
    );
    render(<DashboardPage />);

    const links = (await screen.findAllByRole('link')).map((link) => link.getAttribute('href'));

    expect(links).toEqual(['/admin/orders', '/admin/payments', '/admin/orders/prints']);
    expect(screen.getByRole('heading', { level: 1, name: messages.admin.shell.landingTitle }));
    expect(screen.queryByText(copy.shortcuts.flagOff)).toBeNull();
    expect(calls).toBe(0);
  });

  it('tells the owner the dashboard flag is off and shows the shortcuts', async () => {
    mocks.features = [{ isEnabled: false, key: 'Reports.Dashboard' }];
    serve();
    render(<DashboardPage />);

    expect(await screen.findByText(copy.shortcuts.flagOff)).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: copy.periods.today })).toBeNull();
  });

  it('shows an empty message when the user may open nothing', async () => {
    mocks.permissions = ['Roles.Manage'];
    mocks.features = [];
    render(<DashboardPage />);

    expect(await screen.findByText(copy.shortcuts.empty)).toBeInTheDocument();
  });

  it('lists the five newest orders from the orders API with number, amount, status and a link', async () => {
    serve();
    render(<DashboardPage />);

    const recent = await screen.findByRole('region', { name: copy.recent.title });
    const link = await within(recent).findByRole('link', { name: 'ORD-10482' });
    const rows = within(recent).getAllByRole('row');

    expect(link).toHaveAttribute('href', '/admin/orders/11111111-1111-4111-8111-111111111111');
    expect(rows).toHaveLength(3);
    expect(within(rows[1] as HTMLElement).getByText(formatMoney(320))).toBeInTheDocument();
    expect(
      within(rows[1] as HTMLElement).getByText(messages.admin.status.order.Delivered),
    ).toBeInTheDocument();
    expect(
      within(rows[2] as HTMLElement).getByText(messages.admin.status.order.PendingPayment),
    ).toBeInTheDocument();
    expect(orderQueries[0]).toContain('pageSize=5');
  });

  it('sends the search text and the status filter to the orders API', async () => {
    serve();
    render(<DashboardPage />);

    const recent = await screen.findByRole('region', { name: copy.recent.title });

    await userEvent.type(within(recent).getByRole('searchbox'), 'Sara{Enter}');
    await waitFor(() => expect(orderQueries.some((query) => query.includes('q=Sara'))).toBe(true));
    await userEvent.selectOptions(
      within(recent).getByRole('combobox', { name: copy.recent.filterLabel }),
      'Delivered',
    );
    await waitFor(() =>
      expect(orderQueries.some((query) => query.includes('status=Delivered'))).toBe(true),
    );
  });

  it('shows the low stock books with the quantity left, and hides the card without Books.Edit', async () => {
    serve();

    const { unmount } = render(<DashboardPage />);
    const stock = await screen.findByRole('region', { name: copy.lowStock.title });

    expect(await within(stock).findByText('Shadow tales')).toBeInTheDocument();
    expect(
      within(stock).getByText(copy.lowStock.left.replace('{count}', formatNumber(4))),
    ).toBeInTheDocument();
    expect(within(stock).getByRole('link', { name: copy.lowStock.viewAll })).toHaveAttribute(
      'href',
      '/admin/books?view=lowStock',
    );
    unmount();

    mocks.permissions = ['Dashboard.View', 'Orders.View'];
    render(<DashboardPage />);
    await screen.findByRole('region', { name: copy.recent.title });

    expect(screen.queryByRole('region', { name: copy.lowStock.title })).toBeNull();
  });

  it('hides the recent orders without Orders.View and never asks the orders API', async () => {
    mocks.permissions = ['Dashboard.View'];
    serve();
    render(<DashboardPage />);
    await screen.findByRole('region', { name: copy.periods.today });

    expect(screen.queryByRole('region', { name: copy.recent.title })).toBeNull();
    expect(orderQueries).toHaveLength(0);
  });

  it('has no accessibility violations with every card loaded', async () => {
    serve();

    const { container } = render(<DashboardPage />);

    await screen.findByRole('table', { name: copy.topTitle });
    await screen.findByRole('img', {
      name: copy.salesChartLabel.replace('{range}', copy.ranges['30d']),
    });

    expect(await axe(container)).toHaveNoViolations();
  });
});
