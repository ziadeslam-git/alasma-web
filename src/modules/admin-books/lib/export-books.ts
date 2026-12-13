import messages from '@/i18n/messages/ar.json';
import { downloadCsv, fetchAllRows } from '@/shared/lib/export/csv';

import { listAdminBooks, type AdminBooksQuery } from '../api/admin-books-api';

const copy = messages.admin.books;
const statusLabels: Record<string, string> = messages.admin.status.book;
const FILE_NAME = 'books';

export async function exportBooks(query: AdminBooksQuery, isDeletedTab: boolean): Promise<void> {
  const books = await fetchAllRows((page, pageSize) =>
    listAdminBooks({ ...query, page, pageSize }),
  );
  const { columns } = copy;

  downloadCsv(
    [
      [columns.book, columns.isbn, columns.price, columns.discount, columns.stock, columns.status],
      ...books
        // The API has no "deleted only", so the tab keeps the deleted rows here too.
        .filter((book) => !isDeletedTab || book.isDeleted)
        .map((book) => [
          book.title,
          book.isbn ?? '',
          book.price,
          book.discountPercent,
          book.stockQuantity,
          statusLabels[book.status] ?? book.status,
        ]),
    ],
    FILE_NAME,
  );
}
