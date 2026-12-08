import messages from '@/i18n/messages/ar.json';
import { adminUserRoute, routes } from '@/shared/config/routes';
import { formatDate, formatMoney } from '@/shared/lib/format';

import type { AdminSearchResult } from './search-api';
import type { SearchGroupKey, SearchRow } from './search-index';

const copy = messages.admin.search;
const status = messages.admin.status;
const SEPARATOR = ' · ';

const join = (...parts: (string | null)[]) => parts.filter(Boolean).join(SEPARATOR);

export type DataGroupKey = Extract<SearchGroupKey, 'orders' | 'books' | 'customers' | 'authors'>;

// The API's groups as the design's result rows. Money and dates are shown as the API returned them.
export function toDataRows(data: AdminSearchResult): Record<DataGroupKey, SearchRow[]> {
  return {
    authors: (data.authors ?? []).map((author) => ({
      badge: copy.author,
      href: `${routes.admin}/authors/${author.id}`,
      key: `author-${author.id}`,
      sub: copy.author,
      title: author.name,
    })),
    books: (data.books ?? []).map((book) => ({
      badge: status.book[book.status],
      href: `${routes.admin}/books/${book.id}`,
      key: `book-${book.id}`,
      sub: book.isbn ?? '',
      title: book.title,
    })),
    customers: (data.customers ?? []).map((customer) => ({
      badge: customer.isActive ? copy.customerActive : copy.customerInactive,
      href: adminUserRoute(Number(customer.id)),
      key: `customer-${customer.id}`,
      sub: join(customer.email, customer.phone),
      title: customer.fullName,
    })),
    orders: (data.orders ?? []).map((order) => ({
      badge: status.order[order.status],
      href: `${routes.admin}/orders/${encodeURIComponent(order.id)}`,
      key: `order-${order.id}`,
      sub: join(order.recipientName, formatMoney(Number(order.total)), formatDate(order.createdAt)),
      title: copy.orderTitle.replace('{number}', order.orderNumber),
    })),
  };
}
