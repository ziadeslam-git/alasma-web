import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { formatMoney } from '@/shared/lib/format';

import type { Bundle } from '../api/offers-api';
import { BoughtTogether } from './bought-together';

const entry = (id: number) => ({
  quantity: 1,
  book: { id, slug: `book-${id}`, title: `book ${id}`, coverImageUrl: null },
});
// Only the fields the section reads.
const bundle = {
  price: 270,
  booksTotal: 360,
  saving: 90,
  stockStatus: 'InStock',
  books: [entry(1), entry(2)],
} as unknown as Bundle;

describe('BoughtTogether', () => {
  it('shows the books, the API prices and the soon add button', () => {
    const { container } = render(<BoughtTogether bundle={bundle} />);

    expect(screen.getAllByRole('link')).toHaveLength(2);
    expect(screen.getByText(formatMoney(270))).toBeInTheDocument();
    expect(screen.getByText(formatMoney(360))).toBeInTheDocument();
    expect(screen.getByText(messages.offers.boughtTogether)).toBeInTheDocument();
    expect(container.querySelector('[data-feature="bundle-add-to-cart"]')).toHaveAttribute('inert');
  });
});
