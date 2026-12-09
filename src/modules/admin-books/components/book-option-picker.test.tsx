import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { Field } from '@/shared/ui/field';

import { BookOptionPicker } from './book-option-picker';

vi.mock('@/modules/auth', async () => {
  const { createBrowserClient } = await import('@/shared/lib/api');

  return {
    getAdminApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
  };
});

const copy = messages.admin.bookPicker;
const BASE = 'http://localhost/api/v1';

function Harness() {
  const [value, setValue] = useState('');

  return (
    <Field label="الكتاب">
      <BookOptionPicker emptyLabel="اختر" value={value} onChange={setValue} />
    </Field>
  );
}

describe('BookOptionPicker', () => {
  it('loads the options, then searches with q after the 300ms pause (one call for the typed text)', async () => {
    const user = userEvent.setup();
    const queries: string[] = [];

    server.use(
      http.get(`${BASE}/admin/books/options`, ({ request }) => {
        const url = new URL(request.url);

        queries.push(url.searchParams.get('q') ?? '');

        return HttpResponse.json({
          hasNextPage: false,
          items: [{ id: 9, title: 'ظلال الحكاية' }],
          page: 1,
          pageSize: 50,
          totalCount: 1,
          totalPages: 1,
        });
      }),
    );
    render(<Harness />);

    expect(await screen.findByRole('option', { name: 'ظلال الحكاية' })).toBeInTheDocument();
    expect(queries).toEqual(['']);

    await user.type(screen.getByLabelText(copy.search), 'ظلال');

    await waitFor(() => expect(queries).toEqual(['', 'ظلال']));
  });

  it('keeps the chosen book while the search changes and says when nothing matches', async () => {
    const user = userEvent.setup();

    server.use(
      http.get(`${BASE}/admin/books/options`, ({ request }) => {
        const q = new URL(request.url).searchParams.get('q');
        const items = q ? [] : [{ id: 9, title: 'ظلال الحكاية' }];

        return HttpResponse.json({
          hasNextPage: false,
          items,
          page: 1,
          pageSize: 50,
          totalCount: items.length,
          totalPages: 1,
        });
      }),
    );
    render(<Harness />);
    await screen.findByRole('option', { name: 'ظلال الحكاية' });
    await user.selectOptions(screen.getByLabelText('الكتاب'), 'ظلال الحكاية');
    await user.type(screen.getByLabelText(copy.search), 'zzz');

    expect(await screen.findByText(copy.empty)).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'ظلال الحكاية' })).toBeInTheDocument();
    expect(screen.getByLabelText('الكتاب')).toHaveValue('9');
  });
});
