import messages from '@/i18n/messages/ar.json';
import { downloadCsv, fetchAllRows } from '@/shared/lib/export/csv';

import { listStockBooks, type StockBooksQuery } from '../api/admin-stock-books-api';

const copy = messages.admin.stock;
const FILE_NAME = 'stock';

export async function exportStock(query: StockBooksQuery): Promise<void> {
  const books = await fetchAllRows((page, pageSize) =>
    listStockBooks({ ...query, page, pageSize }),
  );
  const { columns } = copy;

  downloadCsv(
    [
      [columns.book, messages.admin.books.columns.isbn, columns.quantity, columns.status],
      ...books.map((book) => [
        book.title,
        book.isbn ?? '',
        book.stockQuantity,
        book.stockQuantity <= 0
          ? copy.status.out
          : book.stockQuantity <= book.lowStockThreshold
            ? copy.status.low
            : copy.status.ok,
      ]),
    ],
    FILE_NAME,
  );
}
