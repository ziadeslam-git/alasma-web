import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import messages from '@/i18n/messages/ar.json';
import { ApiError, getApiErrorMessage } from '@/shared/lib/api';
import { routes } from '@/shared/config/routes';
import { formatMoney } from '@/shared/lib/format';
import { AuthTestProvider } from '@/test/auth-test-provider';
import { axe } from '@/test/axe';
import * as cartApi from '../api/cart-api';
import { CartView } from './cart-view';

it('renders an empty cart accessibly', async () => {
  const { container } = render(
    <CartView readOnly cart={{ items: [], itemsCount: 0, subtotal: 0, totalQuantity: 0 }} />,
  );
  expect(screen.getByRole('heading', { level: 1, name: messages.cart.pageTitle })).toBeVisible();
  expect(screen.getByText(messages.cart.empty)).toBeVisible();
  expect(screen.getByRole('link', { name: messages.cart.browseStore })).toHaveAttribute(
    'href',
    routes.books,
  );
  expect(await axe(container)).toHaveNoViolations();
});

it('keeps a coupon error beside the field without clearing a cart error, then clears it on edit', async () => {
  const remove = vi.spyOn(cartApi, 'removeItem').mockRejectedValueOnce(new Error('failed'));
  const couponFailure = new ApiError({ kind: 'problem', status: 404 });
  const validate = vi.spyOn(cartApi, 'validateCoupon').mockRejectedValueOnce(couponFailure);
  try {
    render(
      <CartView
        cart={{
          subtotal: 25,
          itemsCount: 1,
          totalQuantity: 1,
          items: [
            {
              itemId: 1,
              kind: 'Book',
              productId: 1,
              slug: 'book',
              title: 'Book',
              coverImageUrl: null,
              quantity: 1,
              listUnitPrice: 25,
              unitPrice: 25,
              lineTotal: 25,
              discountPercent: 0,
              warnings: [],
            },
          ],
        }}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: messages.cart.remove }));
    expect(await screen.findByRole('alert')).toHaveTextContent(messages.cart.error);
    const field = screen.getByLabelText(messages.cart.coupon);
    fireEvent.change(field, { target: { value: 'INVALID' } });
    fireEvent.click(screen.getByRole('button', { name: messages.cart.apply }));
    const couponSection = field.closest('div');
    expect(couponSection).not.toBeNull();
    const alert = await within(couponSection as HTMLElement).findByRole('alert');
    expect(alert).toHaveTextContent(getApiErrorMessage(couponFailure));
    expect(field).toHaveAttribute('aria-describedby', alert.id);
    expect(screen.getAllByRole('alert')).toHaveLength(2);
    fireEvent.change(field, { target: { value: 'OTHER' } });
    await waitFor(() =>
      expect(within(couponSection as HTMLElement).queryByRole('alert')).toBeNull(),
    );
    expect(screen.getByRole('alert')).toHaveTextContent(messages.cart.error);
  } finally {
    remove.mockRestore();
    validate.mockRestore();
  }
});

it('shows the confirm-email banner with its resend action, not the inline box, when the coupon answers 403 email_not_confirmed (Task 88)', async () => {
  const validate = vi
    .spyOn(cartApi, 'validateCoupon')
    .mockRejectedValueOnce(
      new ApiError({ kind: 'problem', status: 403, code: 'email_not_confirmed' }),
    );
  try {
    render(
      <AuthTestProvider>
        <CartView
          cart={{
            subtotal: 25,
            itemsCount: 1,
            totalQuantity: 1,
            items: [
              {
                itemId: 1,
                kind: 'Book',
                productId: 1,
                slug: 'book',
                title: 'Book',
                coverImageUrl: null,
                quantity: 1,
                listUnitPrice: 25,
                unitPrice: 25,
                lineTotal: 25,
                discountPercent: 0,
                warnings: [],
              },
            ],
          }}
        />
      </AuthTestProvider>,
    );
    fireEvent.change(screen.getByLabelText(messages.cart.coupon), { target: { value: 'ANY' } });
    fireEvent.click(screen.getByRole('button', { name: messages.cart.apply }));

    expect(await screen.findByRole('region', { name: messages.account.unconfirmed })).toBeVisible();
    expect(screen.getByRole('button', { name: messages.account.resend })).toBeEnabled();
    expect(screen.queryByRole('alert')).toBeNull();
  } finally {
    validate.mockRestore();
  }
});

it('shows API line prices and warnings accessibly', async () => {
  const { container } = render(
    <CartView
      readOnly
      cart={{
        subtotal: 25,
        itemsCount: 1,
        totalQuantity: 1,
        items: [
          {
            itemId: 1,
            kind: 'Book',
            productId: 1,
            slug: 'book',
            title: 'Book',
            coverImageUrl: null,
            quantity: 1,
            listUnitPrice: 30,
            unitPrice: 25,
            lineTotal: 25,
            discountPercent: 10,
            warnings: [{ code: 'out_of_stock', availableQuantity: 0 }],
          },
        ],
      }}
    />,
  );
  expect(screen.getByText(messages.cart.outOfStock, { exact: false })).toBeVisible();
  expect(container).toHaveTextContent('25');
  expect(await axe(container)).toHaveNoViolations();
});

it('shows the item count and the API totals: list price, coupon discount and the total after the coupon', async () => {
  const validate = vi.spyOn(cartApi, 'validateCoupon').mockResolvedValueOnce({
    code: 'SAVE',
    discountAmount: 5,
    discountType: 'Fixed',
    eligibleSubtotal: 25,
    scope: 'Store',
    subtotal: 25,
    subtotalAfterDiscount: 20,
  });
  try {
    render(
      <CartView
        cart={{
          subtotal: 25,
          itemsCount: 1,
          totalQuantity: 1,
          items: [
            {
              itemId: 1,
              kind: 'Book',
              productId: 1,
              slug: 'book',
              title: 'Book',
              coverImageUrl: null,
              quantity: 1,
              listUnitPrice: 30,
              unitPrice: 25,
              lineTotal: 25,
              discountPercent: 10,
              warnings: [],
            },
          ],
        }}
      />,
    );
    expect(screen.getByText(messages.cart.countOne)).toBeVisible();
    expect(screen.getByText(messages.cart.shippingAtCheckout)).toBeVisible();
    fireEvent.change(screen.getByLabelText(messages.cart.coupon), { target: { value: 'SAVE' } });
    fireEvent.click(screen.getByRole('button', { name: messages.cart.apply }));
    const total = (await screen.findByText(messages.cart.total)).closest('div');
    expect(total).not.toBeNull();
    expect(total as HTMLElement).toHaveTextContent('20');
    expect(screen.getByText(messages.cart.couponDiscount)).toBeVisible();
  } finally {
    validate.mockRestore();
  }
});

it('says a Library coupon covers only the own books, with the eligible amount of the API', async () => {
  const validate = vi.spyOn(cartApi, 'validateCoupon').mockResolvedValueOnce({
    code: 'LIB',
    discountAmount: 2,
    discountType: 'Fixed',
    eligibleSubtotal: 12,
    scope: 'Library',
    subtotal: 25,
    subtotalAfterDiscount: 23,
  });
  try {
    render(
      <CartView
        cart={{
          subtotal: 25,
          itemsCount: 1,
          totalQuantity: 1,
          items: [
            {
              itemId: 1,
              kind: 'Book',
              productId: 1,
              slug: 'book',
              title: 'Book',
              coverImageUrl: null,
              quantity: 1,
              listUnitPrice: 25,
              unitPrice: 25,
              lineTotal: 25,
              discountPercent: 0,
              warnings: [],
            },
          ],
        }}
      />,
    );
    fireEvent.change(screen.getByLabelText(messages.cart.coupon), { target: { value: 'LIB' } });
    fireEvent.click(screen.getByRole('button', { name: messages.cart.apply }));
    const [before] = messages.cart.couponLibraryOnly.split('{amount}');

    expect(await screen.findByText(before!.trim(), { exact: false })).toHaveTextContent('12');
  } finally {
    validate.mockRestore();
  }
});

const line = (itemId: number, quantity: number) => ({
  itemId,
  kind: 'Book' as const,
  productId: itemId,
  slug: `book-${itemId}`,
  title: `Book ${itemId}`,
  coverImageUrl: null,
  quantity,
  listUnitPrice: 10,
  unitPrice: 10,
  lineTotal: quantity * 10,
  discountPercent: 0,
  warnings: [],
});
const twoLines = {
  subtotal: 30,
  itemsCount: 2,
  totalQuantity: 3,
  items: [line(1, 1), line(2, 2)],
};

it('shows the new quantity at once, marks only that line and the totals as pending, and keeps the cart on screen', async () => {
  let finish: () => void = () => undefined;
  vi.spyOn(cartApi, 'updateQuantity').mockImplementationOnce(
    () => new Promise<void>((resolve) => (finish = resolve)),
  );
  const { container } = render(<CartView cart={twoLines} />);
  const [plus] = screen.getAllByRole('button', { name: messages.cart.increaseQuantity });
  const rowOne = screen.getByRole('heading', { name: 'Book 1' }).closest('li');

  fireEvent.click(plus as HTMLElement);

  await waitFor(() => expect(within(rowOne as HTMLElement).getByText('2')).toBeVisible());
  expect(rowOne).toHaveAttribute('aria-busy', 'true');
  expect(screen.getByRole('heading', { name: 'Book 2' }).closest('li')).not.toHaveAttribute(
    'aria-busy',
  );
  expect(plus).toBeDisabled();
  expect(container.querySelector('aside')).toHaveAttribute('aria-busy', 'true');
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  // the other line stays usable
  expect(screen.getAllByRole('button', { name: messages.cart.increaseQuantity })[1]).toBeEnabled();
  finish();
});

it('rolls the quantity back and shows the Arabic reason when the API refuses', async () => {
  vi.spyOn(cartApi, 'updateQuantity').mockRejectedValueOnce(
    new ApiError({ kind: 'problem', status: 409, code: 'stock_insufficient' }),
  );
  render(<CartView cart={twoLines} />);
  const rowOne = screen.getByRole('heading', { name: 'Book 1' }).closest('li') as HTMLElement;

  fireEvent.click(screen.getAllByRole('button', { name: messages.cart.increaseQuantity })[0]!);

  expect(await screen.findByRole('alert')).toHaveTextContent(
    getApiErrorMessage(new ApiError({ kind: 'problem', status: 409, code: 'stock_insufficient' })),
  );
  expect(within(rowOne).queryByText('2')).not.toBeInTheDocument();
  expect(within(rowOne).getByText('1')).toBeVisible();
  expect(rowOne).not.toHaveAttribute('aria-busy');
  expect(screen.getAllByRole('button', { name: messages.cart.increaseQuantity })[0]).toBeEnabled();
});

it('asks the API for the coupon again when the cart changes, and carries it to checkout', async () => {
  const line = {
    itemId: 1,
    kind: 'Book' as const,
    productId: 1,
    slug: 'book',
    title: 'Book',
    coverImageUrl: null,
    listUnitPrice: 100,
    unitPrice: 100,
    discountPercent: 0,
    warnings: [],
  };
  const cartOf = (quantity: number) => ({
    subtotal: quantity * 100,
    itemsCount: 1,
    totalQuantity: quantity,
    items: [{ ...line, quantity, lineTotal: quantity * 100 }],
  });
  const resultOf = (subtotal: number, discountAmount: number) => ({
    code: 'SAVE',
    discountAmount,
    discountType: 'Percent' as const,
    eligibleSubtotal: subtotal,
    scope: 'Store' as const,
    subtotal,
    subtotalAfterDiscount: subtotal - discountAmount,
  });
  const validate = vi
    .spyOn(cartApi, 'validateCoupon')
    .mockResolvedValueOnce(resultOf(100, 10))
    .mockResolvedValueOnce(resultOf(200, 20));
  try {
    const { rerender } = render(<CartView cart={cartOf(1)} />);
    fireEvent.change(screen.getByLabelText(messages.cart.coupon), { target: { value: ' SAVE ' } });
    fireEvent.click(screen.getByRole('button', { name: messages.cart.apply }));
    expect(await screen.findByText(formatMoney(90))).toBeVisible();
    expect(screen.getByRole('link', { name: messages.cart.checkout })).toHaveAttribute(
      'href',
      `${routes.checkout}?coupon=SAVE`,
    );

    rerender(<CartView cart={cartOf(2)} />);
    expect(screen.queryByText(formatMoney(90))).toBeNull();
    expect(await screen.findByText(formatMoney(180))).toBeVisible();
    expect(validate).toHaveBeenNthCalledWith(1, 'SAVE');
    expect(validate).toHaveBeenCalledTimes(2);
  } finally {
    validate.mockRestore();
  }
});
