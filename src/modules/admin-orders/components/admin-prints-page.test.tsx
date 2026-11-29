import { render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';

import { AdminPrintsPage } from './admin-prints-page';

const mocks = vi.hoisted(() => ({
  params: '' as string,
  permissions: [] as string[],
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/orders/prints',
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(mocks.params),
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

const copy = messages.admin.prints;
const LIST = 'http://localhost/api/v1/admin/orders';
const ITEM = {
  createdAt: '2026-10-12T10:00:00Z',
  expiresAt: null,
  governorate: 'القاهرة',
  itemsCount: 1,
  orderId: 'o-1',
  orderNumber: 'AS-20418',
  paymentMethod: 'ManualTransfer',
  phone: '01000000000',
  recipientName: 'أحمد محمد',
  status: 'Confirmed',
  total: 160,
};
const DETAILS = {
  address: {
    addressLine: '12 شارع الحرية',
    city: 'سموحة',
    governorateName: 'الإسكندرية',
    landmark: null,
    phone: '01012345678',
    recipientName: 'أحمد محمد',
    shippingZoneId: 2,
  },
  adminNotes: null,
  allowedActions: [],
  cancelReason: null,
  createdAt: '2026-10-12T10:42:00Z',
  customerNotes: null,
  expiresAt: null,
  id: 'o-1',
  items: [
    {
      bookId: 1,
      bundleId: null,
      components: [],
      discountPercent: 0,
      finalUnitPrice: 120,
      isbn: null,
      lineTotal: 120,
      quantity: 1,
      title: 'ظلال الحكاية',
      type: 'Book',
      unitPrice: 120,
    },
  ],
  itemsCount: 1,
  openAlertsCount: 0,
  orderNumber: 'AS-20418',
  paymentMethod: 'ManualTransfer',
  payments: [],
  pricing: { couponCode: null, couponDiscount: 0, shippingFee: 40, subtotal: 120, total: 160 },
  requiresManualRefund: false,
  rowVersion: 'AAAAAAAAB9E=',
  shipment: null,
  status: 'Confirmed',
  timeline: [],
};

function page(items: object[]) {
  return { items, page: 1, pageSize: 10, totalCount: items.length, totalPages: 1 };
}

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <AdminPrintsPage />
    </ToastProvider>,
  );
}

describe('AdminPrintsPage', () => {
  beforeEach(() => {
    mocks.params = '';
    mocks.permissions = ['Orders.View'];
    server.use(http.get(`${LIST}/o-1`, () => HttpResponse.json(DETAILS)));
  });

  it('prints the latest confirmed order by default with the three sheets', async () => {
    server.use(
      http.get(LIST, ({ request }) =>
        HttpResponse.json(
          page(new URL(request.url).searchParams.get('status') === 'Confirmed' ? [ITEM] : []),
        ),
      ),
    );
    renderPage();

    expect(await screen.findByText(copy.invoice.title)).toBeInTheDocument();
    expect(screen.getByText(copy.receipt.title)).toBeInTheDocument();
    expect(screen.getByText(copy.label.title)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: copy.printAll })).toBeInTheDocument();
    // hand-written from the fixture: 120 book + 40 shipping = 160
    expect(screen.getAllByText(/160/).length).toBeGreaterThan(0);
  });

  it('shows the order named in the address even when the list does not hold it', async () => {
    mocks.params = 'order=o-1';
    server.use(http.get(LIST, () => HttpResponse.json(page([]))));
    renderPage();

    expect(await screen.findByText(copy.invoice.title)).toBeInTheDocument();
  });

  it('shows the empty state when nothing is ready to print', async () => {
    server.use(http.get(LIST, () => HttpResponse.json(page([]))));
    renderPage();

    expect(await screen.findByText(copy.emptyTitle)).toBeInTheDocument();
  });

  it('shows an error with a retry when the list fails', async () => {
    server.use(http.get(LIST, () => new HttpResponse(null, { status: 500 })));
    renderPage();

    expect(await screen.findByText(copy.errorTitle)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: copy.retry })).toBeInTheDocument();
  });

  it('shows nothing of the page without Orders.View', async () => {
    mocks.permissions = [];
    renderPage();

    expect(screen.queryByRole('heading', { level: 1, name: copy.title })).toBeNull();
  });
});
