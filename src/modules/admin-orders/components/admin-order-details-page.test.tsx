import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';

import type { AdminOrderDetails } from '../api/admin-order-details-api';
import { AdminOrderDetailsPage } from './admin-order-details-page';

const mocks = vi.hoisted(() => ({
  auth: { status: 'authenticated', user: { features: [], permissions: [], roles: ['Admin'] } } as {
    status: string;
    user: {
      features: { isEnabled: boolean; key: string }[];
      permissions: string[];
      roles: string[];
    } | null;
  },
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/orders/o-1',
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/modules/auth', async () => {
  const { createBrowserClient } = await import('@/shared/lib/api');

  return {
    getAdminApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
    useAuth: () => mocks.auth,
  };
});

const copy = messages.admin.orderDetails;
const base = 'http://localhost/api/v1/admin/orders/o-1';
const ROW_VERSION = 'AAAAAAAAB9E=';
const NEXT_VERSION = 'AAAAAAAAB9I=';

const ORDER: AdminOrderDetails = {
  address: {
    addressLine: '12 شارع الحرية',
    city: 'سموحة',
    governorateName: 'الإسكندرية',
    landmark: null,
    phone: '01012345678',
    recipientName: 'أحمد محمد',
    shippingZoneId: 2,
  },
  adminNotes: 'الإيصال واضح والمبلغ مطابق.',
  allowedActions: ['Confirm', 'Cancel'],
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
      isbn: '9780000000001',
      lineTotal: 120,
      quantity: 1,
      title: 'ظلال الحكاية',
      type: 'Book',
      unitPrice: 120,
    },
    {
      bookId: 2,
      bundleId: null,
      components: [],
      discountPercent: 0,
      finalUnitPrice: 130,
      isbn: null,
      lineTotal: 130,
      quantity: 1,
      title: 'ليالي القاهرة',
      type: 'Book',
      unitPrice: 130,
    },
  ],
  itemsCount: 2,
  openAlertsCount: 0,
  orderNumber: 'AS-20418',
  paymentMethod: 'CashOnDelivery',
  payments: [
    {
      amount: 240,
      hasProof: false,
      id: 'p-1',
      method: 'CashOnDelivery',
      rejectionReason: null,
      reviewedAt: null,
      reviewedBy: null,
      senderPhone: null,
      status: 'Pending',
      submittedAt: null,
      transactionReference: null,
    },
  ],
  pricing: { couponCode: 'ASMA20', couponDiscount: 50, shippingFee: 40, subtotal: 250, total: 240 },
  requiresManualRefund: false,
  rowVersion: ROW_VERSION,
  shipment: null,
  status: 'PendingPayment',
  timeline: [{ at: '2026-10-12T10:42:00Z', status: 'PendingPayment' }],
};

const VIEW = ['Orders.View'];
const CHANGE = ['Orders.View', 'Orders.ChangeStatus'];
const ALL = ['Orders.View', 'Orders.ChangeStatus', 'Orders.Cancel'];

function problem(status: number, code: string) {
  return HttpResponse.json(
    { code, status, title: code, type: 'about:blank' },
    { headers: { 'content-type': 'application/problem+json' }, status },
  );
}

function renderPage() {
  return render(
    <ToastProvider label="toasts">
      <AdminOrderDetailsPage id="o-1" />
    </ToastProvider>,
  );
}

function signIn(permissions: string[], features: { isEnabled: boolean; key: string }[] = []) {
  mocks.auth = { status: 'authenticated', user: { features, permissions, roles: ['Admin'] } };
}

function serveOrder(order: Partial<AdminOrderDetails> = {}) {
  server.use(http.get(base, () => HttpResponse.json({ ...ORDER, ...order })));
}

async function openPage(
  order: Partial<AdminOrderDetails> = {},
  permissions: string[] = ALL,
  features: { isEnabled: boolean; key: string }[] = [],
) {
  signIn(permissions, features);
  serveOrder(order);
  const view = renderPage();

  await screen.findByRole('heading', { level: 1, name: /AS-20418/ });

  return view;
}

const shipmentPanel = () => screen.getByRole('region', { name: copy.shipping.title });
const statusPanel = () => screen.getByRole('region', { name: copy.status.title });

describe('AdminOrderDetailsPage', () => {
  beforeEach(() => {
    signIn(ALL);
  });

  it('shows the order the way the API sent it, with no email', async () => {
    await openPage();

    expect(screen.getAllByText('ظلال الحكاية').length).toBeGreaterThan(0);
    expect(screen.getAllByText('ليالي القاهرة').length).toBeGreaterThan(0);
    // hand-written from the fixture: 120 + 130 = 250, coupon 50, shipping 40, total 240
    expect(screen.getByText('250 ج.م')).toBeInTheDocument();
    expect(screen.getByText('− 50 ج.م')).toBeInTheDocument();
    expect(screen.getByText('40 ج.م')).toBeInTheDocument();
    expect(screen.getAllByText('240 ج.م').length).toBeGreaterThan(0);
    expect(screen.getByText('خصم ASMA20')).toBeInTheDocument();
    expect(screen.getByText('01012345678')).toBeInTheDocument();
    expect(screen.getByText(copy.log.PendingPayment)).toBeInTheDocument();
    expect(screen.queryByText(/@/)).toBeNull();
  });

  it.each([
    ['cancel', ['Confirm', 'Cancel'], copy.dialogs.cancel.title],
    ['status', ['Confirm', 'Cancel'], copy.dialogs.confirm.title],
  ] as const)('opens the %s question when the row asked for it', async (intent, actions, title) => {
    serveOrder({ allowedActions: [...actions] });
    render(
      <ToastProvider label="toasts">
        <AdminOrderDetailsPage id="o-1" intent={intent} />
      </ToastProvider>,
    );

    expect(await screen.findByRole('alertdialog', { name: title })).toBeInTheDocument();
  });

  it('asks nothing when the order does not allow what the row asked', async () => {
    serveOrder({ allowedActions: [] });
    render(
      <ToastProvider label="toasts">
        <AdminOrderDetailsPage id="o-1" intent="cancel" />
      </ToastProvider>,
    );
    await screen.findByRole('heading', { level: 1, name: /AS-20418/ });

    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('draws only the buttons the order allows', async () => {
    await openPage({ allowedActions: ['Confirm', 'Cancel'] });

    const panel = within(statusPanel());

    expect(panel.getByRole('button', { name: copy.status.confirm })).toBeEnabled();
    expect(panel.getByRole('button', { name: copy.status.cancel })).toBeEnabled();
    expect(panel.queryByRole('button', { name: copy.status.prepare })).toBeNull();
    expect(panel.queryByRole('button', { name: copy.status.deliver })).toBeNull();
  });

  it('hides cancel from a user without Orders.Cancel and every transition from a view-only user', async () => {
    const view = await openPage({ allowedActions: ['Confirm', 'Cancel'] }, CHANGE);

    expect(within(statusPanel()).getByRole('button', { name: copy.status.confirm })).toBeEnabled();
    expect(within(statusPanel()).queryByRole('button', { name: copy.status.cancel })).toBeNull();

    view.unmount();
    await openPage({ allowedActions: ['Confirm', 'Cancel'] }, VIEW);

    const panel = within(statusPanel());

    expect(panel.queryByRole('button', { name: copy.status.confirm })).toBeNull();
    // the design's view-only panel: the three buttons are drawn and disabled, with the amber note
    for (const button of panel.getAllByRole('button')) {
      expect(button).toBeDisabled();
    }

    expect(panel.getByText(/صلاحيتك/)).toBeInTheDocument();
  });

  it('confirms through a dialog and shows the order the API answers with', async () => {
    const seen: unknown[] = [];

    server.use(
      http.post(`${base}/confirm`, async ({ request }) => {
        seen.push(await request.json());

        return HttpResponse.json({
          ...ORDER,
          allowedActions: ['Prepare'],
          rowVersion: NEXT_VERSION,
          status: 'Confirmed',
        });
      }),
    );
    await openPage();
    await userEvent.click(within(statusPanel()).getByRole('button', { name: copy.status.confirm }));

    const dialog = await screen.findByRole('alertdialog');

    await userEvent.click(
      within(dialog).getByRole('button', { name: copy.dialogs.confirm.action }),
    );

    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(seen).toEqual([{ rowVersion: ROW_VERSION }]);
    expect(within(statusPanel()).getByRole('button', { name: copy.status.prepare })).toBeEnabled();
    expect(within(statusPanel()).queryByRole('button', { name: copy.status.confirm })).toBeNull();
  });

  it('sends one request for a double click on the dialog button', async () => {
    let calls = 0;

    server.use(
      http.post(`${base}/prepare`, async () => {
        calls += 1;
        await new Promise((resolve) => setTimeout(resolve, 30));

        return HttpResponse.json({ ...ORDER, allowedActions: [], status: 'Preparing' });
      }),
    );
    await openPage({ allowedActions: ['Prepare'], status: 'Confirmed' });
    await userEvent.click(within(statusPanel()).getByRole('button', { name: copy.status.prepare }));

    const dialog = await screen.findByRole('alertdialog');
    const confirm = within(dialog).getByRole('button', { name: copy.dialogs.prepare.action });

    await userEvent.dblClick(confirm);
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(calls).toBe(1);
  });

  it('delivers through a dialog', async () => {
    const seen: unknown[] = [];

    server.use(
      http.post(`${base}/deliver`, async ({ request }) => {
        seen.push(await request.json());

        return HttpResponse.json({ ...ORDER, allowedActions: [], status: 'Delivered' });
      }),
    );
    await openPage({ allowedActions: ['Deliver'], status: 'Shipped' });
    await userEvent.click(within(statusPanel()).getByRole('button', { name: copy.status.deliver }));
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.dialogs.deliver.action,
      }),
    );

    await waitFor(() => expect(seen).toEqual([{ rowVersion: ROW_VERSION }]));
  });

  it('cancels only with a reason, says the stock comes back, and sends the reason', async () => {
    const seen: unknown[] = [];

    server.use(
      http.post(`${base}/cancel`, async ({ request }) => {
        seen.push(await request.json());

        return HttpResponse.json({ ...ORDER, allowedActions: [], status: 'Cancelled' });
      }),
    );
    await openPage();
    await userEvent.click(within(statusPanel()).getByRole('button', { name: copy.status.cancel }));

    const dialog = await screen.findByRole('alertdialog');
    const confirm = within(dialog).getByRole('button', { name: copy.dialogs.cancel.action });

    expect(within(dialog).getByText(/المخزون/)).toBeInTheDocument();
    expect(confirm).toBeDisabled();

    await userEvent.type(within(dialog).getByRole('textbox'), 'العميل طلب الإلغاء');
    expect(confirm).toBeEnabled();
    await userEvent.click(confirm);

    await waitFor(() => expect(seen).toEqual([{ reason: 'العميل طلب الإلغاء' }]));
  });

  it('ships with a carrier and a tracking number, both required', async () => {
    const seen: unknown[] = [];

    server.use(
      http.post(`${base}/ship`, async ({ request }) => {
        seen.push(await request.json());

        return HttpResponse.json({
          ...ORDER,
          allowedActions: ['deliver'],
          shipment: {
            carrierName: 'بوسطة',
            deliveredAt: null,
            expectedDeliveryDate: null,
            shippedAt: '2026-10-13T09:00:00Z',
            trackingNumber: 'TRK-1',
          },
          status: 'Shipped',
        });
      }),
    );
    await openPage({ allowedActions: ['Ship', 'Cancel'], status: 'Preparing' });

    await userEvent.click(
      within(shipmentPanel()).getByRole('button', { name: copy.shipping.ship }),
    );
    expect(await screen.findByText(copy.shipping.required)).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).toBeNull();

    await userEvent.type(screen.getByLabelText(copy.shipping.carrier), 'بوسطة');
    await userEvent.type(screen.getByLabelText(copy.shipping.tracking), 'TRK-1');
    await userEvent.click(
      within(shipmentPanel()).getByRole('button', { name: copy.shipping.ship }),
    );
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.dialogs.ship.action,
      }),
    );

    await waitFor(() =>
      expect(seen).toEqual([
        {
          carrierName: 'بوسطة',
          expectedDeliveryDate: null,
          notes: null,
          rowVersion: ROW_VERSION,
          trackingNumber: 'TRK-1',
        },
      ]),
    );
    expect(await screen.findByRole('button', { name: copy.shipping.save })).toBeInTheDocument();
  });

  it('edits the shipment of a shipped order', async () => {
    const seen: unknown[] = [];

    server.use(
      http.put(`${base}/shipment`, async ({ request }) => {
        seen.push(await request.json());

        return HttpResponse.json(ORDER);
      }),
    );
    await openPage({
      allowedActions: ['deliver'],
      shipment: {
        carrierName: 'بوسطة',
        deliveredAt: null,
        expectedDeliveryDate: null,
        shippedAt: '2026-10-13T09:00:00Z',
        trackingNumber: 'TRK-1',
      },
      status: 'Shipped',
    });

    const tracking = screen.getByLabelText(copy.shipping.tracking);

    await userEvent.clear(tracking);
    await userEvent.type(tracking, 'TRK-2');
    await userEvent.click(screen.getByRole('button', { name: copy.shipping.save }));

    await waitFor(() =>
      expect(seen).toEqual([
        { carrierName: 'بوسطة', expectedDeliveryDate: null, notes: null, trackingNumber: 'TRK-2' },
      ]),
    );
  });

  it.each([
    ['order_not_cancellable', 422, messages.apiErrors.codes.order_not_cancellable],
    ['order_not_cash_on_delivery', 422, messages.apiErrors.adminCodes.order_not_cash_on_delivery],
    ['invalid_state_transition', 422, messages.apiErrors.adminCodes.invalid_state_transition],
  ])('shows the text of %s and closes the dialog', async (code, status, text) => {
    server.use(http.post(`${base}/confirm`, () => problem(status, code)));
    await openPage();
    await userEvent.click(within(statusPanel()).getByRole('button', { name: copy.status.confirm }));
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.dialogs.confirm.action,
      }),
    );

    expect(await screen.findByText(text)).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
  });

  it('reloads the order after invalid_state_transition so the buttons follow the new state', async () => {
    let reads = 0;

    server.use(
      http.get(base, () => {
        reads += 1;

        return HttpResponse.json(
          reads === 1 ? ORDER : { ...ORDER, allowedActions: ['Prepare'], status: 'Confirmed' },
        );
      }),
      http.post(`${base}/confirm`, () => problem(422, 'invalid_state_transition')),
    );
    signIn(ALL);
    renderPage();
    await userEvent.click(
      await within(await screen.findByRole('region', { name: copy.status.title })).findByRole(
        'button',
        { name: copy.status.confirm },
      ),
    );
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.dialogs.confirm.action,
      }),
    );

    expect(
      await within(await screen.findByRole('region', { name: copy.status.title })).findByRole(
        'button',
        { name: copy.status.prepare },
      ),
    ).toBeEnabled();
    expect(reads).toBe(2);
  });

  it('opens the conflict dialog on a stale rowVersion and loads the server copy', async () => {
    let reads = 0;

    server.use(
      http.get(base, () => {
        reads += 1;

        return HttpResponse.json(
          reads === 1
            ? ORDER
            : {
                ...ORDER,
                allowedActions: ['Prepare'],
                rowVersion: NEXT_VERSION,
                status: 'Confirmed',
              },
        );
      }),
      http.post(`${base}/confirm`, () => problem(409, 'order_concurrency_conflict')),
    );
    signIn(ALL);
    renderPage();
    await userEvent.click(
      await within(await screen.findByRole('region', { name: copy.status.title })).findByRole(
        'button',
        { name: copy.status.confirm },
      ),
    );
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: copy.dialogs.confirm.action,
      }),
    );

    const conflict = await screen.findByRole('alertdialog', {
      name: messages.admin.conflict.title,
    });

    await userEvent.click(
      within(conflict).getByRole('button', { name: messages.admin.conflict.loadServer }),
    );

    expect(
      await within(screen.getByRole('region', { name: copy.status.title })).findByRole('button', {
        name: copy.status.prepare,
      }),
    ).toBeEnabled();
  });

  it('shows the not-found state for an unknown order', async () => {
    signIn(ALL);
    server.use(http.get(base, () => problem(404, 'order_not_found')));
    renderPage();

    expect(await screen.findByText(copy.notFoundTitle)).toBeInTheDocument();
  });

  it('shows the error state with a retry for a server failure', async () => {
    signIn(ALL);
    server.use(http.get(base, () => new HttpResponse(null, { status: 500 })));
    renderPage();

    expect(await screen.findByText(copy.errorTitle)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: copy.retry })).toBeInTheDocument();
  });

  it('shows the manual refund banner and the open alerts', async () => {
    await openPage({ openAlertsCount: 2, requiresManualRefund: true });

    expect(screen.getByText(copy.refundBanner)).toBeInTheDocument();
    expect(screen.getByText(copy.openAlerts.replace('{count}', '2'))).toBeInTheDocument();
  });

  it('shows a bundle with its components under the parent line', async () => {
    await openPage({
      items: [
        {
          bookId: null,
          bundleId: 7,
          components: [{ bookId: 5, isbn: null, quantity: 2, title: 'الجزء الأول' }],
          discountPercent: 0,
          finalUnitPrice: 90,
          isbn: null,
          lineTotal: 90,
          quantity: 1,
          title: 'حزمة الحكايات',
          type: 'Bundle',
          unitPrice: 90,
        },
      ],
    });

    expect(screen.getAllByText('حزمة الحكايات').length).toBeGreaterThan(0);
    expect(screen.getByText('الجزء الأول')).toBeInTheDocument();
  });

  describe('internal note', () => {
    const NOTE = ['Orders.View', 'Orders.AddNote'];

    it('saves the first note straight away with PATCH and clears the field', async () => {
      const seen: unknown[] = [];

      server.use(
        http.patch(`${base}/notes`, async ({ request }) => {
          seen.push(await request.json());

          return HttpResponse.json({ ...ORDER, adminNotes: 'تم التواصل مع العميل' });
        }),
      );
      const user = userEvent.setup();

      await openPage({ adminNotes: null }, NOTE);
      await user.type(
        screen.getByRole('textbox', { name: copy.notes.title }),
        'تم التواصل مع العميل',
      );
      await user.click(screen.getByRole('button', { name: copy.notes.add }));

      expect(await screen.findByText(copy.notes.saved)).toBeInTheDocument();
      expect(seen).toEqual([{ note: 'تم التواصل مع العميل' }]);
      expect(screen.queryByRole('alertdialog')).toBeNull();
      expect(screen.getByRole('textbox', { name: copy.notes.title })).toHaveValue('');
      expect(screen.getAllByText('تم التواصل مع العميل').length).toBeGreaterThan(0);
    });

    it('shows why the first note was not saved, and keeps the text', async () => {
      const user = userEvent.setup();

      server.use(http.patch(`${base}/notes`, () => problem(500, 'internal_error')));
      await openPage({ adminNotes: null }, NOTE);
      await user.type(screen.getByRole('textbox', { name: copy.notes.title }), 'ملاحظة');
      await user.click(screen.getByRole('button', { name: copy.notes.add }));

      expect(await screen.findByText(messages.apiErrors.admin.kinds.server)).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: copy.notes.title })).toHaveValue('ملاحظة');
    });

    it('warns that the whole text is replaced and names the current note before saving', async () => {
      const seen: unknown[] = [];

      server.use(
        http.patch(`${base}/notes`, async ({ request }) => {
          seen.push(await request.json());

          return HttpResponse.json({ ...ORDER, adminNotes: 'نص جديد' });
        }),
      );
      const user = userEvent.setup();

      await openPage({}, NOTE);
      await user.type(screen.getByRole('textbox', { name: copy.notes.title }), 'نص جديد');
      await user.click(screen.getByRole('button', { name: copy.notes.add }));

      const dialog = await screen.findByRole('alertdialog');

      expect(within(dialog).getByText(/هيتبدل النص كله/)).toBeInTheDocument();
      expect(within(dialog).getByText(/الإيصال واضح والمبلغ مطابق/)).toBeInTheDocument();
      expect(seen).toHaveLength(0);
      await user.click(within(dialog).getByRole('button', { name: copy.notes.dialog.action }));

      await waitFor(() => expect(seen).toEqual([{ note: 'نص جديد' }]));
      await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    });

    it('draws the field and the button disabled without Orders.AddNote', async () => {
      await openPage({}, ['Orders.View']);

      expect(screen.getByRole('textbox', { name: copy.notes.title })).toBeDisabled();
      expect(screen.getByRole('button', { name: copy.notes.add })).toBeDisabled();
    });

    it('shows the note as plain text, never as HTML', async () => {
      await openPage({ adminNotes: '<img src=x onerror=alert(1)>' }, NOTE);

      expect(screen.getByText(/<img src=x onerror=alert\(1\)>/)).toBeInTheDocument();
      expect(document.querySelector('img[src="x"]')).toBeNull();
    });
  });

  describe('raise an alert', () => {
    const RAISE = ['Orders.View', 'Orders.AddNote', 'Orders.RaiseAlert'];
    const FLAG_ON = [{ isEnabled: true, key: 'Orders.Alerts' }];

    it('needs a type and a message, sends them, then raises the open-alerts banner', async () => {
      const seen: unknown[] = [];

      server.use(
        http.post(`${base}/alerts`, async ({ request }) => {
          seen.push(await request.json());

          return HttpResponse.json(
            { id: 9, message: 'x', orderId: 'o-1', status: 'Open', type: 'Other' },
            { status: 201 },
          );
        }),
      );
      const user = userEvent.setup();

      await openPage({}, RAISE, FLAG_ON);
      await user.click(screen.getByRole('button', { name: copy.raiseAlert }));

      const dialog = await screen.findByRole('dialog');

      await user.click(within(dialog).getByRole('button', { name: copy.alert.submit }));
      expect(seen).toHaveLength(0);
      expect(within(dialog).getByText(copy.alert.typeRequired)).toBeInTheDocument();

      await user.selectOptions(within(dialog).getByRole('combobox'), 'PaymentMismatch');
      await user.type(within(dialog).getByRole('textbox'), 'المبلغ المحوّل أقل من الإجمالي');
      await user.click(within(dialog).getByRole('button', { name: copy.alert.submit }));

      await waitFor(() =>
        expect(seen).toEqual([
          { message: 'المبلغ المحوّل أقل من الإجمالي', type: 'PaymentMismatch' },
        ]),
      );
      expect(await screen.findByText(copy.alert.raised)).toBeInTheDocument();
      expect(screen.getByText(copy.openAlerts.replace('{count}', '1'))).toBeInTheDocument();
    });

    it('hides the button when the Orders.Alerts flag is not in the list', async () => {
      await openPage({}, RAISE, []);

      expect(screen.queryByRole('button', { name: copy.raiseAlert })).toBeNull();
    });

    it('draws the button disabled when the flag is switched off', async () => {
      await openPage({}, RAISE, [{ isEnabled: false, key: 'Orders.Alerts' }]);

      expect(screen.getByRole('button', { name: copy.raiseAlert })).toBeDisabled();
    });

    it('hides the button from a user without Orders.RaiseAlert', async () => {
      await openPage({}, ['Orders.View', 'Orders.AddNote'], FLAG_ON);

      expect(screen.queryByRole('button', { name: copy.raiseAlert })).toBeNull();
    });
  });
  it('has no accessibility violations', async () => {
    const { container } = await openPage();

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('print menu in the head', () => {
  const PRINT_FLAG = 'Orders.InvoicePrint';

  it('shows the print button for a confirmed order when the flag is on', async () => {
    await openPage({ status: 'Confirmed' }, VIEW, [{ isEnabled: true, key: PRINT_FLAG }]);

    expect(screen.getByRole('link', { name: copy.print })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/admin\/orders\/prints\?order=/),
    );
  });

  it('hides it when the flag is absent (an Admin with the flag closed)', async () => {
    await openPage({ status: 'Confirmed' }, VIEW);

    expect(screen.queryByRole('button', { name: copy.print })).not.toBeInTheDocument();
  });

  it('draws it faded for the owner when the flag is switched off', async () => {
    await openPage({ status: 'Confirmed' }, ALL, [{ isEnabled: false, key: PRINT_FLAG }]);

    expect(screen.getByRole('button', { name: copy.print })).toBeDisabled();
  });

  it('has no print button while the order is not confirmed yet', async () => {
    await openPage({ status: 'PendingPayment' }, ALL, [{ isEnabled: true, key: PRINT_FLAG }]);

    expect(screen.queryByRole('button', { name: copy.print })).not.toBeInTheDocument();
  });
});

describe('confirm payment in the head', () => {
  const REVIEW = [...VIEW, 'Payments.Review'];
  const SUBMITTED = {
    ...ORDER.payments[0]!,
    hasProof: true,
    method: 'ManualTransfer' as const,
    status: 'Submitted' as const,
  };
  // The view-only status panel also draws the frame's dimmed copy of the button: the head one comes first.
  const headButton = () => screen.getAllByRole('button', { name: copy.confirmPayment })[0]!;
  const approveUrl = 'http://localhost/api/v1/admin/payments/p-1/approve';

  it('approves the submitted payment after the dialog and reads the order again', async () => {
    let approved = 0;

    server.use(
      http.post(approveUrl, () => {
        approved += 1;

        return new HttpResponse(null, { status: 204 });
      }),
    );
    await openPage({ allowedActions: [], payments: [SUBMITTED], status: 'PaymentReview' }, REVIEW);
    serveOrder({ payments: [{ ...SUBMITTED, status: 'Approved' }], status: 'Confirmed' });

    await userEvent.click(headButton());

    const dialog = await screen.findByRole('alertdialog');

    await userEvent.click(within(dialog).getByRole('button', { name: copy.confirmPayment }));

    await waitFor(() => expect(approved).toBe(1));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    await waitFor(() => expect(headButton()).toBeDisabled());
  });

  it('is drawn but disabled with a reason when no payment waits for review', async () => {
    await openPage({ status: 'PendingPayment' }, REVIEW);

    const button = headButton();

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('title', copy.confirmPaymentNone);
  });

  it('is absent without Payments.Review', async () => {
    await openPage({ payments: [SUBMITTED], status: 'PaymentReview' }, VIEW);

    // only the dimmed copy in the view-only panel remains
    expect(screen.getAllByRole('button', { name: copy.confirmPayment })).toHaveLength(1);
  });
});
