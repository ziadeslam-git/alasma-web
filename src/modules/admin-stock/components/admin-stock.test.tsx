import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';

import { canDecrease, isLargeDecrease, parseQuantity, toQuantityDelta } from '../lib/stock-rules';
import { AdjustStockDialog } from './adjust-stock-dialog';
import { BookStockActions } from './book-stock-actions';
import { MovementsList } from './movements-list';

const mocks = vi.hoisted(() => ({ permissions: [] as string[] }));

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

const copy = messages.admin.stock;
const dialog = copy.adjustDialog;
const BASE = 'http://localhost/api/v1';
const PROBLEM = { 'Content-Type': 'application/problem+json' };
const BOOK = { id: 5, stockQuantity: 42, title: 'ظلال الحكاية' };

function movement(over: Record<string, unknown> = {}) {
  return {
    createdAt: '2026-11-29T10:20:00Z',
    createdBy: 3,
    id: 1,
    orderId: null,
    quantity: 20,
    reason: 'جرد الشهر',
    stockAfter: 62,
    type: 'Adjustment',
    ...over,
  };
}

const startsWith = (name: string) => new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);

function renderDialog(onAdjusted = vi.fn()) {
  render(
    <ToastProvider label="toasts">
      <AdjustStockDialog book={BOOK} open onAdjusted={onAdjusted} onOpenChange={vi.fn()} />
    </ToastProvider>,
  );

  return onAdjusted;
}

async function fill(user: ReturnType<typeof userEvent.setup>, quantity: string, reason: string) {
  await user.type(screen.getByLabelText(startsWith(dialog.quantity)), quantity);
  await user.type(screen.getByLabelText(startsWith(dialog.reason)), reason);
}

function captureAdjustments(
  response: () => Response = () => HttpResponse.json(movement(), { status: 201 }),
) {
  const bodies: unknown[] = [];

  server.use(
    http.post(`${BASE}/admin/books/5/stock-adjustments`, async ({ request }) => {
      bodies.push(await request.json());

      return response();
    }),
  );

  return bodies;
}

const problem = (status: number, body: Record<string, unknown>) =>
  HttpResponse.json(
    { status, title: 'x', type: 'about:blank', ...body },
    { headers: PROBLEM, status },
  );

beforeEach(() => {
  mocks.permissions = ['Books.ManageStock'];
});

describe('stock rules', () => {
  it('only an Adjustment may decrease; Purchase and Return always add', () => {
    expect(canDecrease('Adjustment')).toBe(true);
    expect(canDecrease('Purchase')).toBe(false);
    expect(canDecrease('Return')).toBe(false);
    expect(toQuantityDelta('Purchase', 'decrease', 7)).toBe(7);
    expect(toQuantityDelta('Return', 'decrease', 7)).toBe(7);
    expect(toQuantityDelta('Adjustment', 'increase', 7)).toBe(7);
    expect(toQuantityDelta('Adjustment', 'decrease', 7)).toBe(-7);
  });

  it('accepts whole numbers from 1 to 1,000,000 only', () => {
    expect(parseQuantity('1')).toBe(1);
    expect(parseQuantity(' 1000000 ')).toBe(1_000_000);
    expect(parseQuantity('0')).toBeNull();
    expect(parseQuantity('1000001')).toBeNull();
    expect(parseQuantity('-5')).toBeNull();
    expect(parseQuantity('2.5')).toBeNull();
    expect(parseQuantity('')).toBeNull();
  });

  it('asks again only for a decrease above 50', () => {
    expect(isLargeDecrease(-50)).toBe(false);
    expect(isLargeDecrease(-51)).toBe(true);
    expect(isLargeDecrease(500)).toBe(false);
  });
});

describe('adjust dialog', () => {
  it('201: sends type, signed quantity and trimmed reason, then reports the movement', async () => {
    const user = userEvent.setup();
    const bodies = captureAdjustments(() =>
      HttpResponse.json(movement({ quantity: 12, stockAfter: 54, type: 'Purchase' }), {
        status: 201,
      }),
    );
    const onAdjusted = renderDialog();

    await fill(user, '12', '  فاتورة 77  ');
    await user.click(screen.getByRole('button', { name: dialog.submit }));

    await waitFor(() => expect(onAdjusted).toHaveBeenCalledTimes(1));
    expect(bodies).toEqual([{ quantityDelta: 12, reason: 'فاتورة 77', type: 'Purchase' }]);
    expect(onAdjusted.mock.calls[0]?.[0]).toMatchObject({ stockAfter: 54 });
    expect(await screen.findByText(dialog.saved.replace('{stockAfter}', '54'))).toBeInTheDocument();
  });

  it('an Adjustment that decreases sends a negative quantityDelta', async () => {
    const user = userEvent.setup();
    const bodies = captureAdjustments();

    renderDialog();
    await user.selectOptions(screen.getByLabelText(dialog.type), 'Adjustment');
    await user.selectOptions(screen.getByLabelText(dialog.direction), 'decrease');
    await fill(user, '5', 'تالف');
    await user.click(screen.getByRole('button', { name: dialog.submit }));

    await waitFor(() => expect(bodies).toHaveLength(1));
    expect(bodies[0]).toEqual({ quantityDelta: -5, reason: 'تالف', type: 'Adjustment' });
  });

  it('Purchase and Return have no direction choice', async () => {
    const user = userEvent.setup();

    renderDialog();
    expect(screen.queryByLabelText(dialog.direction)).not.toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText(dialog.type), 'Return');
    expect(screen.queryByLabelText(dialog.direction)).not.toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText(dialog.type), 'Adjustment');
    expect(screen.getByLabelText(dialog.direction)).toBeInTheDocument();
  });

  it('a decrease above 50 asks first; the request waits for the confirmation', async () => {
    const user = userEvent.setup();
    const bodies = captureAdjustments();

    renderDialog();
    await user.selectOptions(screen.getByLabelText(dialog.type), 'Adjustment');
    await user.selectOptions(screen.getByLabelText(dialog.direction), 'decrease');
    await fill(user, '51', 'خطأ جرد');
    await user.click(screen.getByRole('button', { name: dialog.submit }));

    expect(
      await screen.findByText(dialog.confirmBody.replace('{quantity}', '51')),
    ).toBeInTheDocument();
    expect(bodies).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: dialog.back }));
    expect(screen.getByLabelText(startsWith(dialog.quantity))).toHaveValue('51');
    expect(bodies).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: dialog.submit }));
    await user.click(await screen.findByRole('button', { name: dialog.confirmDecrease }));

    await waitFor(() => expect(bodies).toHaveLength(1));
    expect(bodies[0]).toMatchObject({ quantityDelta: -51 });
  });

  it('a decrease of exactly 50 is sent without asking', async () => {
    const user = userEvent.setup();
    const bodies = captureAdjustments();

    renderDialog();
    await user.selectOptions(screen.getByLabelText(dialog.type), 'Adjustment');
    await user.selectOptions(screen.getByLabelText(dialog.direction), 'decrease');
    await fill(user, '50', 'جرد');
    await user.click(screen.getByRole('button', { name: dialog.submit }));

    await waitFor(() => expect(bodies).toHaveLength(1));
  });

  it('409 stock_insufficient: shows the quantity that is available', async () => {
    const user = userEvent.setup();

    captureAdjustments(() => problem(409, { availableQuantity: 3, code: 'stock_insufficient' }));
    renderDialog();
    await user.selectOptions(screen.getByLabelText(dialog.type), 'Adjustment');
    await user.selectOptions(screen.getByLabelText(dialog.direction), 'decrease');
    await fill(user, '10', 'جرد');
    await user.click(screen.getByRole('button', { name: dialog.submit }));

    expect(
      await screen.findByText(dialog.insufficient.replace('{available}', '3')),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(startsWith(dialog.quantity))).toHaveValue('10');
  });

  it('409 stock_limit_exceeded: shows its own message and keeps the form', async () => {
    const user = userEvent.setup();

    captureAdjustments(() => problem(409, { code: 'stock_limit_exceeded' }));
    renderDialog();
    await fill(user, '1000000', 'شحنة');
    await user.click(screen.getByRole('button', { name: dialog.submit }));

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.stock_limit_exceeded),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(startsWith(dialog.reason))).toHaveValue('شحنة');
  });

  it('refuses an empty reason and a bad quantity without calling the API', async () => {
    const user = userEvent.setup();
    const bodies = captureAdjustments();

    renderDialog();
    await user.click(screen.getByRole('button', { name: dialog.submit }));

    expect(screen.getByText(dialog.quantityInvalid)).toBeInTheDocument();
    expect(screen.getByText(dialog.reasonRequired)).toBeInTheDocument();
    expect(bodies).toHaveLength(0);
  });
});

describe('book stock actions', () => {
  function renderActions(isDisabled = false) {
    render(
      <ToastProvider label="toasts">
        <BookStockActions
          book={BOOK}
          disabled={isDisabled}
          isDeleted={false}
          onAdjusted={vi.fn()}
        />
      </ToastProvider>,
    );
  }

  it('is hidden without Books.ManageStock', () => {
    mocks.permissions = ['Books.Edit'];
    renderActions();

    expect(screen.queryByRole('button', { name: copy.adjust })).not.toBeInTheDocument();
  });

  it('is enabled, not dimmed, with the permission', () => {
    renderActions();

    expect(screen.getByRole('button', { name: copy.adjust })).toBeEnabled();
    expect(screen.getByRole('button', { name: copy.card.openHistory })).toBeEnabled();
  });

  it('waits while the form has unsaved edits, and says why', () => {
    renderActions(true);

    expect(screen.getByRole('button', { name: copy.adjust })).toBeDisabled();
    expect(screen.getByText(copy.card.dirtyHint)).toBeInTheDocument();
  });

  it('opens the movements log', async () => {
    const user = userEvent.setup();

    server.use(
      http.get(`${BASE}/admin/books/5/stock-movements`, () =>
        HttpResponse.json({
          hasNextPage: false,
          hasPreviousPage: false,
          items: [movement()],
          page: 1,
          pageSize: 10,
          totalCount: 1,
          totalPages: 1,
        }),
      ),
    );
    renderActions();
    await user.click(screen.getByRole('button', { name: copy.card.openHistory }));

    expect(await screen.findByText('جرد الشهر')).toBeInTheDocument();
    expect(screen.getByText(/تعديل: \+20/)).toBeInTheDocument();
  });
});

describe('movements list', () => {
  it('shows the server numbers, signs a sale, and pages', async () => {
    const user = userEvent.setup();
    const pages: string[] = [];

    server.use(
      http.get(`${BASE}/admin/books/5/stock-movements`, ({ request }) => {
        const page = new URL(request.url).searchParams.get('page') ?? '1';

        pages.push(page);

        return HttpResponse.json({
          hasNextPage: page === '1',
          hasPreviousPage: page === '2',
          items: [
            movement({
              id: Number(page),
              orderId: '11111111-2222-3333-4444-555555555555',
              quantity: -2,
              reason: null,
              stockAfter: 40,
              type: 'Sale',
            }),
          ],
          page: Number(page),
          pageSize: 10,
          totalCount: 12,
          totalPages: 2,
        });
      }),
    );
    render(<MovementsList bookId={5} refreshKey={0} />);

    expect(await screen.findByText(/بيع: −2/)).toBeInTheDocument();
    expect(screen.getByText(/المخزون بعدها: 40/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: copy.movements.next }));
    await waitFor(() => expect(pages).toEqual(['1', '2']));
  });

  it('empty and failed states', async () => {
    server.use(
      http.get(`${BASE}/admin/books/5/stock-movements`, () =>
        HttpResponse.json({
          hasNextPage: false,
          hasPreviousPage: false,
          items: [],
          page: 1,
          pageSize: 10,
          totalCount: 0,
          totalPages: 0,
        }),
      ),
    );
    const { unmount } = render(<MovementsList bookId={5} refreshKey={0} />);

    expect(await screen.findByText(copy.movements.empty)).toBeInTheDocument();
    unmount();

    server.use(
      http.get(`${BASE}/admin/books/5/stock-movements`, () => problem(500, { code: 'server' })),
    );
    render(<MovementsList bookId={5} refreshKey={0} />);

    expect(await screen.findByText(copy.movements.error)).toBeInTheDocument();
  });
});
