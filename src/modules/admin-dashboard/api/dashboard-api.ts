import { getAdminApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';

import type { DashboardRange } from '../lib/range';

export type DashboardSummary = components['schemas']['DashboardSummaryDto'];
export type DashboardPeriod = components['schemas']['DashboardPeriodDto'];
export type SalesPoint = components['schemas']['SalesChartPointDto'];
export type TopBook = components['schemas']['TopBookDto'];
export type StatusCount = components['schemas']['OrdersByStatusDto'];

export const TOP_BOOKS_LIMIT = 5;

// GET /api/v1/admin/dashboard/summary (Dashboard.View + Reports.Dashboard): today, this month and the counters.
export async function getDashboardSummary(): Promise<DashboardSummary> {
  const result = await getAdminApiClient().GET('/api/v1/admin/dashboard/summary', {
    cache: 'no-store',
  });

  if (!result.data) throw new Error('Missing summary');

  return result.data;
}

// PUT .../sales-goal (Settings.Manage): null removes the goal.
export async function setSalesGoal(amount: number | null): Promise<void> {
  await getAdminApiClient().PUT('/api/v1/admin/dashboard/sales-goal', { body: { amount } });
}

// GET .../sales-chart?range: one point per period of the range, empty periods included (the backend fills them).
export async function getSalesChart(range: DashboardRange): Promise<SalesPoint[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/dashboard/sales-chart', {
    cache: 'no-store',
    params: { query: { range } },
  });

  if (!result.data) throw new Error('Missing sales chart');

  return result.data;
}

// GET .../top-books?range&limit: the best sellers of the range (limit is at most 10 on the backend).
export async function getTopBooks(range: DashboardRange): Promise<TopBook[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/dashboard/top-books', {
    cache: 'no-store',
    params: { query: { limit: TOP_BOOKS_LIMIT, range } },
  });

  if (!result.data) throw new Error('Missing top books');

  return result.data;
}

// GET .../orders-by-status?range: the count of orders per status for the range.
export async function getOrdersByStatus(range: DashboardRange): Promise<StatusCount[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/dashboard/orders-by-status', {
    cache: 'no-store',
    params: { query: { range } },
  });

  if (!result.data) throw new Error('Missing orders by status');

  return result.data;
}

export type RecentOrder = components['schemas']['AdminOrderListItemDto'];
export type LowStockBook = components['schemas']['BookAdminListItemDto'];
export type OrderStatusValue = components['schemas']['OrderStatus'];

export const RECENT_ORDERS_LIMIT = 5;
export const LOW_STOCK_LIMIT = 2;

export type RecentOrdersQuery = { q: string; status: OrderStatusValue | '' };

// GET /api/v1/admin/orders (Orders.View): the first page, the API's own order, with the owner's search and status.
export async function getRecentOrders(filter: RecentOrdersQuery): Promise<RecentOrder[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/orders', {
    cache: 'no-store',
    params: {
      query: {
        page: 1,
        pageSize: RECENT_ORDERS_LIMIT,
        q: filter.q || undefined,
        status: filter.status || undefined,
      },
    },
  });

  if (!result.data) throw new Error('Missing recent orders');

  return result.data.items;
}

// GET /api/v1/admin/books?lowStock=true: the books at or under their own low-stock threshold (the API decides).
export async function getLowStockBooks(): Promise<LowStockBook[]> {
  const result = await getAdminApiClient().GET('/api/v1/admin/books', {
    cache: 'no-store',
    params: { query: { lowStock: true, page: 1, pageSize: LOW_STOCK_LIMIT } },
  });

  if (!result.data) throw new Error('Missing low stock books');

  return result.data.items;
}
