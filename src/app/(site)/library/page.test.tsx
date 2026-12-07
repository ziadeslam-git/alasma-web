import { render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';

import LibraryPage from './page';

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
  usePathname: () => '/library',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

describe('LibraryPage', () => {
  it('asks for the library scope only and offers no publisher filter', async () => {
    const queries: URLSearchParams[] = [];

    server.use(
      http.get('*/api/v1/books', ({ request }) => {
        queries.push(new URL(request.url).searchParams);
        return HttpResponse.json({ items: [], page: 1, pageSize: 12, totalCount: 0 });
      }),
      http.get('*/api/v1/categories', () => HttpResponse.json([])),
      http.get('*/api/v1/authors/options', () => HttpResponse.json([])),
      http.get('*/api/v1/publishers', () => HttpResponse.json([])),
    );

    render(await LibraryPage({ searchParams: Promise.resolve({ publisher: 'other' }) }));

    expect(queries[0]?.get('scope')).toBe('library');
    expect(queries[0]?.has('publisher')).toBe(false);
    expect(
      screen.getByRole('heading', { level: 1, name: messages.catalog.library.title }),
    ).toBeInTheDocument();
    expect(screen.queryByText(messages.catalog.filters.groups.publisher)).not.toBeInTheDocument();
  });
});
