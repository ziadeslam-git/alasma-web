import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import messages from '@/i18n/messages/ar.json';

import { BookDescription, LONG_DESCRIPTION_LENGTH } from './book-description';

const labels = messages.catalog.detail.description;

describe('BookDescription', () => {
  it('shows a short description whole, with no toggle', () => {
    render(<BookDescription text="a" />);

    expect(screen.queryByRole('button')).toBeNull();
  });

  it('folds a long description behind "read more"', async () => {
    render(<BookDescription text={'a'.repeat(LONG_DESCRIPTION_LENGTH + 1)} />);

    await userEvent.click(screen.getByRole('button', { name: labels.readMore }));

    expect(screen.getByRole('button', { name: labels.readLess })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });
});
