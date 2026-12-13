import messages from '@/i18n/messages/ar.json';
import { downloadCsv, fetchAllRows } from '@/shared/lib/export/csv';
import { formatDate } from '@/shared/lib/format';

import { listAdminOrders, type AdminOrdersQuery } from '../api/admin-orders-api';

const copy = messages.admin.orders;
const statusLabels: Record<string, string> = messages.admin.status.order;
const FILE_NAME = 'orders';

// The list the filters show, all its pages, as a spreadsheet. Totals are the API's own numbers.
export async function exportOrders(query: AdminOrdersQuery): Promise<void> {
  const orders = await fetchAllRows((page, pageSize) =>
    listAdminOrders({ ...query, page, pageSize }),
  );
  const { columns } = copy;

  downloadCsv(
    [
      [
        columns.order,
        columns.customer,
        columns.books,
        columns.total,
        columns.payment,
        columns.status,
        columns.date,
      ],
      ...orders.map((order) => [
        order.orderNumber,
        order.recipientName,
        order.itemsCount,
        order.total,
        copy.paymentMethods[order.paymentMethod],
        statusLabels[order.status] ?? order.status,
        formatDate(order.createdAt),
      ]),
    ],
    FILE_NAME,
  );
}
