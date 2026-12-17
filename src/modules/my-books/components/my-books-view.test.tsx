import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { ApiError } from '@/shared/lib/api';
import { formatDate } from '@/shared/lib/format';
import { axe } from '@/test/axe';

import type { MyBook, MyBooksPage } from '../api/my-books-api';
import { MyBooksView } from './my-books-view';

const mocks = vi.hoisted(() => ({ list: vi.fn() }));

vi.mock('@/modules/account', () => ({ UnconfirmedEmailBanner: () => <p>unconfirmed</p> }));
vi.mock('../api/my-books-api', () => ({ getMyBooks: mocks.list, MY_BOOKS_PAGE_SIZE: 48 }));

const text = messages.myBooks;

const book = (id: number, overrides: Partial<MyBook> = {}): MyBook => ({
  bookId: id,
  slug: `book-${id}`,
  title: `Book ${id}`,
  coverImageUrl: null,
  authors: ['Author One', 'Author Two'],
  totalQuantity: 1,
  lastPurchasedAt: '2026-11-20T10:00:00Z',
  ...overrides,
});

const pageOf = (items: MyBook[], overrides: Partial<MyBooksPage> = {}): MyBooksPage => ({
  items,
  page: 1,
  pageSize: 48,
  totalCount: items.length,
  totalPages: 1,
  hasNextPage: false,
  hasPreviousPage: false,
  ...overrides,
});

describe('MyBooksView', () => {
  beforeEach(() => vi.clearAllMocks());

  it('lists each purchased book with its link, authors, date and copies', async () => {
    mocks.list.mockResolvedValue(pageOf([book(1), book(2, { totalQuantity: 3 })]));
    const { container } = render(<MyBooksView />);

    const list = await screen.findByRole('list', { name: text.listLabel });
    const items = within(list).getAllByRole('listitem');

    expect(items).toHaveLength(2);
    expect(screen.getByRole('heading', { level: 1, name: text.title })).toBeInTheDocument();
    expect(screen.getByText(text.count.replace('{count}', '2'))).toBeInTheDocument();
    expect(within(items[0]!).getByRole('link')).toHaveAttribute('href', '/books/book-1');
    expect(
      within(items[0]!).getByText(
        text.purchasedAt.replace('{date}', formatDate('2026-11-20T10:00:00Z')),
      ),
    ).toBeInTheDocument();
    // One copy says nothing; several copies show the count.
    expect(within(items[0]!).queryByText(/عدد النسخ/)).toBeNull();
    expect(within(items[1]!).getByText(text.quantity.replace('{count}', '3'))).toBeInTheDocument();
    expect(mocks.list).toHaveBeenCalledWith(1);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('asks for the page it was given and shows pagination for several pages', async () => {
    mocks.list.mockResolvedValue(
      pageOf([book(1)], { page: 2, totalCount: 60, totalPages: 2, hasPreviousPage: true }),
    );
    render(<MyBooksView page={2} />);

    await screen.findByRole('list', { name: text.listLabel });

    expect(mocks.list).toHaveBeenCalledWith(2);
    expect(
      screen.getByRole('navigation', { name: messages.catalog.page.pagination.label }),
    ).toBeVisible();
  });

  it('shows the empty state with a link to the store', async () => {
    mocks.list.mockResolvedValue(pageOf([]));
    render(<MyBooksView />);

    expect(await screen.findByText(text.emptyTitle)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: text.emptyAction })).toHaveAttribute('href', '/books');
  });

  it('shows the Arabic error with a retry that reads the list again', async () => {
    mocks.list
      .mockRejectedValueOnce(new ApiError({ kind: 'problem', status: 500 }))
      .mockResolvedValueOnce(pageOf([book(1)]));
    render(<MyBooksView />);

    expect(await screen.findByRole('alert')).toHaveTextContent(text.loadError);
    await userEvent.click(screen.getByRole('button', { name: text.retry }));

    await waitFor(() => expect(screen.getByRole('list', { name: text.listLabel })).toBeVisible());
    expect(mocks.list).toHaveBeenCalledTimes(2);
  });

  it('shows the unconfirmed-email banner instead of an error for email_not_confirmed', async () => {
    mocks.list.mockRejectedValue(
      new ApiError({ kind: 'problem', status: 403, code: 'email_not_confirmed' }),
    );
    render(<MyBooksView />);

    expect(await screen.findByText('unconfirmed')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
