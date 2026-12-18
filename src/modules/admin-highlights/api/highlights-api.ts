import { getAdminApiClient } from '@/modules/auth';
import type { components } from '@/shared/lib/api';

export type Highlight = components['schemas']['HighlightRequest'];
export type AdminHighlights = components['schemas']['AdminHighlightsDto'];
export type HighlightSlot = 'book-of-the-month' | 'editors-pick';

// GET /api/v1/admin/highlights (Content.Manage).
export async function getHighlights(): Promise<AdminHighlights> {
  const result = await getAdminApiClient().GET('/api/v1/admin/highlights', { cache: 'no-store' });

  if (!result.data) throw new Error('Missing highlights');

  return result.data;
}

// The admin answer carries ids only; the public one has the titles of the chosen books.
export async function getHighlightTitles(): Promise<Partial<Record<HighlightSlot, string>>> {
  const { data } = await getAdminApiClient().GET('/api/v1/highlights', { cache: 'no-store' });

  return {
    'book-of-the-month': data?.bookOfTheMonth?.book.title,
    'editors-pick': data?.editorsPick?.book.title,
  };
}

// The titles of the chosen team picks, by book id. The admin answer has ids only, and a book that is not published is
// left out of the public answer, so a missing title is shown as its id.
export async function getTeamPickTitles(): Promise<ReadonlyMap<number, string>> {
  const { data } = await getAdminApiClient().GET('/api/v1/highlights', { cache: 'no-store' });

  return new Map((data?.teamPicks ?? []).map((book) => [book.id, book.title]));
}

// PUT /api/v1/admin/highlights/team-picks: the books in order (at most 12, no repeats; an empty list clears them).
// 422 when a book is not published, and nothing is saved.
export async function saveTeamPicks(bookIds: readonly number[]): Promise<void> {
  await getAdminApiClient().PUT('/api/v1/admin/highlights/team-picks', {
    body: { bookIds: [...bookIds] },
  });
}

// PUT .../{slot}. 422 highlight_book_unavailable for a book that is not published.
export async function saveHighlight(slot: HighlightSlot, body: Highlight): Promise<void> {
  if (slot === 'editors-pick') {
    await getAdminApiClient().PUT('/api/v1/admin/highlights/editors-pick', { body });
  } else {
    await getAdminApiClient().PUT('/api/v1/admin/highlights/book-of-the-month', { body });
  }
}

export async function removeHighlight(slot: HighlightSlot): Promise<void> {
  if (slot === 'editors-pick') {
    await getAdminApiClient().DELETE('/api/v1/admin/highlights/editors-pick');
  } else {
    await getAdminApiClient().DELETE('/api/v1/admin/highlights/book-of-the-month');
  }
}
