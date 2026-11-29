import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';
import { axe } from '@/test/axe';

import type { AdminOrderDetails } from '../api/admin-order-details-api';
import { PrintMenu } from './print-menu';

vi.mock('@/modules/auth', async () => {
  const { createBrowserClient } = await import('@/shared/lib/api');

  return {
    getAdminApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
  };
});

const copy = messages.admin.orderDetails;
const origin = 'http://localhost/api/v1/admin';
const HTML = '<!doctype html><html dir="rtl"><body>doc</body></html>';

const ORDER = {
  id: 'o-1',
  payments: [{ id: 'p-1', status: 'Approved' }],
  status: 'Confirmed',
} as unknown as AdminOrderDetails;

function problem(status: number, code?: string) {
  return HttpResponse.json(
    { ...(code ? { code } : {}), status, title: code ?? 'x', type: 'about:blank' },
    { headers: { 'content-type': 'application/problem+json' }, status },
  );
}

function html() {
  return new HttpResponse(HTML, { headers: { 'content-type': 'text/html' } });
}

function renderMenu(order: Partial<AdminOrderDetails> = {}, isEnabled = true) {
  return render(
    <ToastProvider label="toasts">
      <PrintMenu isEnabled={isEnabled} order={{ ...ORDER, ...order }} />
    </ToastProvider>,
  );
}

let tab: { close: ReturnType<typeof vi.fn>; location: { href: string }; opener: unknown };

beforeEach(() => {
  tab = { close: vi.fn(), location: { href: '' }, opener: 'x' };
  vi.spyOn(window, 'open').mockReturnValue(tab as unknown as Window);
  vi.stubGlobal(
    'URL',
    Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:doc'), revokeObjectURL: vi.fn() }),
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function openMenu() {
  const user = userEvent.setup();

  await user.click(screen.getByRole('button', { name: copy.print }));

  return user;
}

describe('PrintMenu', () => {
  it('offers the invoice, the receipt of the approved payment and the shipping label', async () => {
    renderMenu();
    await openMenu();

    const items = screen.getAllByRole('menuitem').map((item) => item.textContent);

    expect(items).toEqual([
      copy.printMenu.invoice,
      copy.printMenu.receipt,
      copy.printMenu.shippingLabel,
    ]);
    expect(screen.getByText(copy.printMenu.hint)).toBeInTheDocument();
  });

  it.each(['PendingPayment', 'PaymentReview', 'Cancelled'])(
    'is absent while the order is %s',
    (status) => {
      renderMenu({ status } as Partial<AdminOrderDetails>);

      expect(screen.queryByRole('button', { name: copy.print })).not.toBeInTheDocument();
    },
  );

  it('leaves out the receipt of a payment that is not approved', async () => {
    renderMenu({
      payments: [{ id: 'p-1', status: 'Rejected' }],
    } as unknown as Partial<AdminOrderDetails>);
    await openMenu();

    expect(screen.getAllByRole('menuitem')).toHaveLength(2);
    expect(
      screen.queryByRole('menuitem', { name: copy.printMenu.receipt }),
    ).not.toBeInTheDocument();
  });

  it('draws the button faded and closed while the flag is off', () => {
    renderMenu({}, false);

    const button = screen.getByRole('button', { name: copy.print });

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('title', copy.soon);
  });

  it('opens the invoice in a tab with no opener, fetched with the token, and closes the menu', async () => {
    let authorization: string | null = null;

    server.use(
      http.get(`${origin}/orders/o-1/invoice`, ({ request }) => {
        authorization = request.headers.get('authorization');

        return html();
      }),
    );
    renderMenu();
    const user = await openMenu();

    await user.click(screen.getByRole('menuitem', { name: copy.printMenu.invoice }));

    await waitFor(() => {
      expect(tab.location.href).toBe('blob:doc');
    });
    expect(window.open).toHaveBeenCalledWith('about:blank', '_blank');
    expect(tab.opener).toBeNull();
    expect(authorization).toBe('Bearer token');
    await waitFor(() => {
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });
  });

  it('opens the shipping label and the receipt from their own endpoints', async () => {
    const calls: string[] = [];

    server.use(
      http.get(`${origin}/orders/o-1/shipping-label`, () => {
        calls.push('label');

        return html();
      }),
      http.get(`${origin}/payments/p-1/receipt`, () => {
        calls.push('receipt');

        return html();
      }),
    );
    renderMenu();
    const user = await openMenu();

    await user.click(screen.getByRole('menuitem', { name: copy.printMenu.shippingLabel }));
    await waitFor(() => {
      expect(calls).toEqual(['label']);
    });

    await user.click(screen.getByRole('button', { name: copy.print }));
    await user.click(await screen.findByRole('menuitem', { name: copy.printMenu.receipt }));
    await waitFor(() => {
      expect(calls).toEqual(['label', 'receipt']);
    });
  });

  it('numbers the receipts when an order has more than one approved payment', async () => {
    renderMenu({
      payments: [
        { id: 'p-1', status: 'Approved' },
        { id: 'p-2', status: 'Approved' },
      ],
    } as unknown as Partial<AdminOrderDetails>);
    await openMenu();

    expect(screen.getByRole('menuitem', { name: 'إيصال الدفع 1' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'إيصال الدفع 2' })).toBeInTheDocument();
  });

  it('explains a 422 and closes the empty tab', async () => {
    server.use(
      http.get(`${origin}/orders/o-1/invoice`, () => problem(422, 'invoice_not_available')),
    );
    renderMenu();
    const user = await openMenu();

    await user.click(screen.getByRole('menuitem', { name: copy.printMenu.invoice }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      messages.apiErrors.codes.invoice_not_available,
    );
    expect(tab.close).toHaveBeenCalled();
  });

  it('says "not available now" for a 404 with no code (the closed flag)', async () => {
    server.use(http.get(`${origin}/orders/o-1/shipping-label`, () => problem(404)));
    renderMenu();
    const user = await openMenu();

    await user.click(screen.getByRole('menuitem', { name: copy.printMenu.shippingLabel }));

    expect(await screen.findByRole('alert')).toHaveTextContent(copy.printMenu.unavailable);
  });

  it('explains a blocked pop-up', async () => {
    vi.spyOn(window, 'open').mockReturnValue(null);
    renderMenu();
    const user = await openMenu();

    await user.click(screen.getByRole('menuitem', { name: copy.printMenu.invoice }));

    expect(await screen.findByRole('alert')).toHaveTextContent(messages.orders.receiptPopupBlocked);
  });

  it('closes with Escape and has no accessibility violations', async () => {
    const { container } = renderMenu();
    const user = await openMenu();

    expect(await axe(container)).toHaveNoViolations();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
