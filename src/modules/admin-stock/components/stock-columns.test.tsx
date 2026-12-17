import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import messages from '@/i18n/messages/ar.json';

import type { StockBook } from '../api/admin-stock-books-api';
import { buildStockColumns } from './stock-columns';

const copy = messages.admin.stock;

const book = (openStockAlertsCount: number): StockBook => ({
  coverImageUrl: null,
  createdAt: '2026-10-01T10:00:00Z',
  discountPercent: 0,
  id: 1,
  internalCode: 'BK-1',
  isDeleted: false,
  isFeatured: false,
  isNew: false,
  isbn: null,
  lowStockThreshold: 5,
  openStockAlertsCount,
  price: 100,
  slug: 'book-1',
  status: 'Published',
  stockQuantity: 0,
  title: 'Book',
});

function renderNotifyCell(row: StockBook) {
  const column = buildStockColumns({
    onAdjust: () => undefined,
    onHistory: () => undefined,
    selectedId: null,
  }).find((item) => item.id === 'notify');

  render(<>{column?.cell(row)}</>);
}

describe('stock columns: the «أبلغني» column', () => {
  it('shows how many customers are waiting for the book', () => {
    renderNotifyCell(book(12));

    expect(screen.getByText(copy.waiting.replace('{count}', '12'))).toBeInTheDocument();
  });

  it('keeps the neutral dash when nobody asked', () => {
    renderNotifyCell(book(0));

    expect(screen.getByText('—')).toBeInTheDocument();
  });
});
