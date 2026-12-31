import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';

import { AdminHighlightsPage } from './admin-highlights-page';

const copy = messages.admin.highlights;
const tp = copy.teamPicks;
const api = vi.hoisted(() => ({
  getHighlights: vi.fn(),
  getHighlightTitles: vi.fn(),
  getTeamPickTitles: vi.fn(),
  saveTeamPicks: vi.fn(),
  removeHighlight: vi.fn(),
  saveHighlight: vi.fn(),
}));

vi.mock('../api/highlights-api', () => api);
vi.mock('@/modules/admin-books', () => ({
  BookOptionPicker: ({ onChange }: { onChange: (id: string, title: string) => void }) => (
    <button type="button" onClick={() => onChange('9', 'كتاب جديد')}>
      pick-book
    </button>
  ),
}));

describe('AdminHighlightsPage', () => {
  it('saves the stored pick again and asks for a book on the empty one', async () => {
    api.getHighlights.mockResolvedValue({
      bookOfTheMonth: { bookId: 7, title: 'T', text: 'X' },
      editorsPick: null,
      teamPicks: [],
    });
    api.getHighlightTitles.mockResolvedValue({});
    api.getTeamPickTitles.mockResolvedValue(new Map());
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

  it('asks for the title and the text, which the API requires, before sending', async () => {
    api.saveHighlight.mockClear();
    api.getHighlights.mockResolvedValue({ bookOfTheMonth: null, editorsPick: null, teamPicks: [] });
    api.getHighlightTitles.mockResolvedValue({});
    api.getTeamPickTitles.mockResolvedValue(new Map());
    render(<AdminHighlightsPage />);

    const [month] = await screen.findAllByRole('button', { name: copy.save });
    await userEvent.click(screen.getAllByRole('button', { name: 'pick-book' })[0] as HTMLElement);
    await userEvent.click(month as HTMLElement);

    expect(await screen.findAllByText(messages.admin.form.required)).toHaveLength(2);
    expect(api.saveHighlight).not.toHaveBeenCalled();
  });

  it('saves the team picks in the arranged order', async () => {
    api.getHighlights.mockResolvedValue({
      bookOfTheMonth: null,
      editorsPick: null,
      teamPicks: [3, 4],
    });
    api.getHighlightTitles.mockResolvedValue({});
    api.getTeamPickTitles.mockResolvedValue(
      new Map([
        [3, 'الأول'],
        [4, 'الثاني'],
      ]),
    );
    api.saveTeamPicks.mockResolvedValue(undefined);
    render(<AdminHighlightsPage />);

    await userEvent.click(await screen.findByRole('button', { name: `${tp.moveDown}: الأول` }));
    await userEvent.click(screen.getAllByRole('button', { name: 'pick-book' })[2] as HTMLElement);
    await userEvent.click(screen.getByRole('button', { name: tp.save }));

    await waitFor(() => expect(api.saveTeamPicks).toHaveBeenCalledWith([4, 3, 9]));
    expect(await screen.findByText(tp.saved)).toBeInTheDocument();
  });
});
