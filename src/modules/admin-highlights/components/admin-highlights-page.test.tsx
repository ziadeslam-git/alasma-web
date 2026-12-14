import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';

import { AdminHighlightsPage } from './admin-highlights-page';

const copy = messages.admin.highlights;
const api = vi.hoisted(() => ({
  getHighlights: vi.fn(),
  getHighlightTitles: vi.fn(),
  removeHighlight: vi.fn(),
  saveHighlight: vi.fn(),
}));

vi.mock('../api/highlights-api', () => api);
vi.mock('@/modules/admin-books', () => ({ BookOptionPicker: () => null }));

describe('AdminHighlightsPage', () => {
  it('saves the stored pick again and asks for a book on the empty one', async () => {
    api.getHighlights.mockResolvedValue({
      bookOfTheMonth: { bookId: 7, title: 'T', text: 'X' },
      editorsPick: null,
    });
    api.getHighlightTitles.mockResolvedValue({});
    api.saveHighlight.mockResolvedValue(undefined);
    render(<AdminHighlightsPage />);

    const [month, pick] = await screen.findAllByRole('button', { name: copy.save });
    await userEvent.click(month as HTMLElement);
    await userEvent.click(pick as HTMLElement);

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(copy.chooseBook));
    expect(api.saveHighlight).toHaveBeenCalledTimes(1);
    expect(api.saveHighlight).toHaveBeenCalledWith('book-of-the-month', {
      bookId: 7,
      title: 'T',
      text: 'X',
    });
  });
});
