import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';

import { AdminPrintsPage } from './admin-prints-page';

const mocks = vi.hoisted(() => ({
  params: '' as string,
  replace: vi.fn(),
  permissions: [] as string[],
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/orders/prints',
  useRouter: () => ({ replace: mocks.replace }),
  useSearchParams: () => new URLSearchParams(mocks.params),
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
  books: [{ coverImageUrl: null, title: 'ظلال الحكاية' }],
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

const PDF = new Blob(['%PDF-1.4'], { type: 'application/pdf' });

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
    mocks.replace.mockReset();
    mocks.permissions = ['Orders.View'];
    server.use(
      http.get(`${LIST}/o-1`, () => HttpResponse.json(DETAILS)),
      http.get(LIST, () => HttpResponse.json(page([{ ...ITEM, itemsCount: 3 }]))),
    );
  });

  it('lists every order with a short summary of what it holds', async () => {
    renderPage();

    expect(await screen.findByText('#AS-20418')).toBeInTheDocument();
    expect(screen.getByText('ظلال الحكاية')).toBeInTheDocument();
    // hand-written from the fixture: 3 items, the first is named, 2 are the rest
    expect(screen.getByText(copy.summaryMore.replace('{count}', '2'))).toBeInTheDocument();
  });

  it('opens the documents sheet from the eye', async () => {
    renderPage();

    await userEvent.click(
      await screen.findByRole('button', { name: `${copy.viewDocuments}: #AS-20418` }),
    );

    expect(mocks.replace).toHaveBeenCalledWith(expect.stringContaining('order=o-1'), {
      scroll: false,
    });
  });

  it('shows the three documents of the open order, each with print and PDF download', async () => {
    mocks.params = 'order=o-1';
    renderPage();

    expect(await screen.findByText(copy.invoice.title)).toBeInTheDocument();
    expect(screen.getByText(copy.receipt.title)).toBeInTheDocument();
    expect(screen.getByText(copy.label.title)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: copy.downloadPdf })).toHaveLength(3);
    // hand-written from the fixture: 120 book + 40 shipping = 160
    expect(screen.getAllByText(/160/).length).toBeGreaterThan(0);
  });

  it('downloads the invoice as a PDF file', async () => {
    mocks.params = 'order=o-1';
    let didAsk = false;
    server.use(
      http.get(`${LIST}/o-1/invoice.pdf`, () => {
        didAsk = true;

        return new HttpResponse(PDF, { headers: { 'Content-Type': 'application/pdf' } });
      }),
    );
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const create = vi.fn(() => 'blob:x');
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() }));
    renderPage();

    const [first] = await screen.findAllByRole('button', { name: copy.downloadPdf });
    await userEvent.click(first as HTMLElement);

    await waitFor(() => expect(didAsk).toBe(true));
    await waitFor(() => expect(create).toHaveBeenCalled());
    expect(click).toHaveBeenCalled();
    click.mockRestore();
    vi.unstubAllGlobals();
  });

  it('shows an error with a retry when the list fails', async () => {
    server.use(http.get(LIST, () => new HttpResponse(null, { status: 500 })));
    renderPage();

    expect(await screen.findByText(messages.admin.table.errorTitle)).toBeInTheDocument();
  });

  it('shows nothing of the page without Orders.View', async () => {
    mocks.permissions = [];
    renderPage();

    expect(screen.queryByRole('heading', { level: 1, name: copy.title })).toBeNull();
  });
});
