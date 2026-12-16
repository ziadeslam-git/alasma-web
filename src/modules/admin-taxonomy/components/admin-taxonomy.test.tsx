import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { ToastProvider } from '@/shared/ui/toast';

import { AuthorCreatePage, AuthorEditPage } from './author-form-pages';
import { AuthorsPage } from './authors-page';
import { CategoriesPage } from './categories-page';
import { PublishersPage } from './publishers-page';

const mocks = vi.hoisted(() => ({ permissions: [] as string[], replace: vi.fn() }));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/authors',
  useRouter: () => ({ back: vi.fn(), push: vi.fn(), prefetch: vi.fn(), replace: mocks.replace }),
  useSearchParams: () => new URLSearchParams(''),
}));

vi.mock('@/modules/auth', async () => {
  const { createBrowserClient } = await import('@/shared/lib/api');

  return {
    getAdminApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
    getAdminUploadApiClient: () =>
      createBrowserClient({ getAccessToken: () => 'token' }, { baseUrl: 'http://localhost' }),
    useAuth: () => ({
      status: 'authenticated',
      user: { features: [], permissions: mocks.permissions, roles: ['Admin'] },
    }),
  };
});

const copy = messages.admin.taxonomy;
const BASE = 'http://localhost/api/v1';
const PROBLEM = { 'Content-Type': 'application/problem+json' };
const startsWith = (name: string) => new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);

const problem = (status: number, code: string) =>
  HttpResponse.json(
    { code, status, title: 'x', type: 'about:blank' },
    { headers: PROBLEM, status },
  );

function author(over: Record<string, unknown> = {}) {
  return {
    booksCount: 3,
    createdAt: '2026-10-01T10:00:00Z',
    fullBio: 'سيرة',
    hasPage: true,
    id: 7,
    isDeleted: false,
    isHouseAuthor: false,
    name: 'سامي الحكيم',
    photoUrl: null,
    shortBio: 'روائي',
    slug: 'sami',
    socialLinks: null,
    updatedAt: null,
    userId: null,
    ...over,
  };
}

function page(items: unknown[]) {
  return { hasNextPage: false, items, page: 1, pageSize: 20, totalCount: items.length };
}

function category(id: number, parentId: number | null, order: number, name: string) {
  return {
    booksCount: 4,
    childrenCount: 0,
    createdAt: '2026-10-01T10:00:00Z',
    displayOrder: order,
    id,
    imageUrl: null,
    isActive: true,
    name,
    parentId,
    slug: `c${id}`,
    updatedAt: null,
  };
}

function publisher(id: number, name: string, isOwn = false) {
  return {
    booksCount: 2,
    createdAt: '2026-10-01T10:00:00Z',
    id,
    isDeleted: false,
    isOwn,
    logoUrl: null,
    name,
    shortDescription: null,
    slug: `p${id}`,
    updatedAt: null,
  };
}

function renderWithToasts(node: React.ReactNode) {
  return render(<ToastProvider label="toasts">{node}</ToastProvider>);
}

beforeEach(() => {
  mocks.permissions = ['Authors.Manage', 'Categories.Manage', 'Publishers.Manage'];
  mocks.replace.mockReset();
});

describe('authors list', () => {
  it('shows the rows and sends the page and search the API accepts', async () => {
    let query = '';

    server.use(
      http.get(`${BASE}/admin/authors`, ({ request }) => {
        query = new URL(request.url).search;

        return HttpResponse.json(page([author()]));
      }),
    );
    renderWithToasts(<AuthorsPage />);

    expect(await screen.findByText('سامي الحكيم')).toBeInTheDocument();
    expect(query).toContain('page=1');
  });

  it('asks before deleting and shows the API reason when the author still has books', async () => {
    const user = userEvent.setup();

    server.use(
      http.get(`${BASE}/admin/authors`, () => HttpResponse.json(page([author()]))),
      http.delete(`${BASE}/admin/authors/7`, () => problem(409, 'authors_has_books')),
    );
    renderWithToasts(<AuthorsPage />);
    await user.click(await screen.findByRole('button', { name: `${copy.delete} سامي الحكيم` }));
    await user.click(await screen.findByRole('button', { name: copy.confirmDelete }));

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.authors_has_books),
    ).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  });

  it('deletes and reloads the list on success', async () => {
    const user = userEvent.setup();
    let isDeleted = false;

    server.use(
      http.get(`${BASE}/admin/authors`, () => HttpResponse.json(page(isDeleted ? [] : [author()]))),
      http.delete(`${BASE}/admin/authors/7`, () => {
        isDeleted = true;

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderWithToasts(<AuthorsPage />);
    await user.click(await screen.findByRole('button', { name: `${copy.delete} سامي الحكيم` }));
    await user.click(await screen.findByRole('button', { name: copy.confirmDelete }));

    await waitFor(() => expect(screen.queryByText('سامي الحكيم')).not.toBeInTheDocument());
  });

  it('requests nothing without the permission', () => {
    mocks.permissions = [];
    renderWithToasts(<AuthorsPage />);

    expect(screen.queryByText(copy.authors.title)).not.toBeInTheDocument();
  });
});

describe('author form', () => {
  it('creates with a trimmed JSON body, says so and empties the form', async () => {
    const user = userEvent.setup();
    const bodies: Record<string, unknown>[] = [];

    server.use(
      http.post(`${BASE}/admin/authors`, async ({ request }) => {
        bodies.push((await request.json()) as Record<string, unknown>);

        return HttpResponse.json(author({ id: 9 }), { status: 201 });
      }),
    );
    renderWithToasts(<AuthorCreatePage />);
    await user.type(screen.getByLabelText(startsWith(copy.authors.name)), '  ليلى  ');
    await user.click(screen.getAllByRole('button', { name: copy.save })[0] as HTMLElement);

    expect(await screen.findByText(copy.authors.createdNext)).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByLabelText(startsWith(copy.authors.name))).toHaveValue(''),
    );
    expect(mocks.replace).not.toHaveBeenCalled();
    expect(bodies[0]).toMatchObject({
      hasPage: true,
      isHouseAuthor: true,
      name: 'ليلى',
      shortBio: null,
    });
  });

  it('refuses an empty name before any request', async () => {
    const user = userEvent.setup();

    renderWithToasts(<AuthorCreatePage />);
    await user.click(screen.getByRole('button', { name: copy.save }));

    expect(await screen.findAllByRole('alert')).not.toHaveLength(0);
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it('shows not found for an author that does not exist', async () => {
    server.use(http.get(`${BASE}/admin/authors/8`, () => problem(404, 'authors_not_found')));
    renderWithToasts(<AuthorEditPage id="8" />);

    expect(await screen.findByText(copy.notFoundTitle)).toBeInTheDocument();
  });
});

describe('categories', () => {
  const TREE = [
    category(1, null, 0, 'روايات'),
    category(2, null, 1, 'شعر'),
    category(3, 1, 0, 'تاريخية'),
  ];

  function serveTree() {
    server.use(http.get(`${BASE}/admin/categories`, () => HttpResponse.json(TREE)));
  }

  it('moves a category down by sending EVERY sibling in the new order', async () => {
    const user = userEvent.setup();
    const bodies: unknown[] = [];

    serveTree();
    server.use(
      http.put(`${BASE}/admin/categories/reorder`, async ({ request }) => {
        bodies.push(await request.json());

        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderWithToasts(<CategoriesPage subNav={null} />);
    await user.click(
      await screen.findByRole('button', { name: `${copy.categories.moveDown} روايات` }),
    );

    await waitFor(() => expect(bodies).toEqual([{ categoryIds: [2, 1], parentId: null }]));
  });

  it('disables up on the first sibling and down on the last', async () => {
    serveTree();
    renderWithToasts(<CategoriesPage subNav={null} />);

    expect(
      await screen.findByRole('button', { name: `${copy.categories.moveUp} روايات` }),
    ).toBeDisabled();
    expect(screen.getByRole('button', { name: `${copy.categories.moveDown} شعر` })).toBeDisabled();
  });

  it('creates a category last under the chosen parent', async () => {
    const user = userEvent.setup();
    const bodies: unknown[] = [];

    serveTree();
    server.use(
      http.post(`${BASE}/admin/categories`, async ({ request }) => {
        bodies.push(await request.json());

        return HttpResponse.json(category(9, 1, 1, 'خيال'), { status: 201 });
      }),
    );
    renderWithToasts(<CategoriesPage subNav={null} />);
    await screen.findAllByText(/روايات/);
    await user.type(screen.getByLabelText(startsWith(copy.categories.name)), 'خيال');
    await user.selectOptions(screen.getByLabelText(copy.categories.parent), '1');
    await user.click(screen.getByRole('button', { name: copy.save }));

    await waitFor(() =>
      expect(bodies).toEqual([{ displayOrder: 1, isActive: true, name: 'خيال', parentId: 1 }]),
    );
  });

  it('shows the API reason when a parent cycle is refused', async () => {
    const user = userEvent.setup();

    serveTree();
    server.use(
      http.put(`${BASE}/admin/categories/1`, () => problem(422, 'categories_parent_cycle')),
    );
    renderWithToasts(<CategoriesPage subNav={null} />);
    await user.click(await screen.findByRole('button', { name: `${copy.edit} روايات` }));
    await user.click(screen.getByRole('button', { name: copy.save }));

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.categories_parent_cycle),
    ).toBeInTheDocument();
  });

  it('shows the API reason when the parent is not a root category', async () => {
    const user = userEvent.setup();

    serveTree();
    server.use(
      http.put(`${BASE}/admin/categories/2`, () => problem(422, 'categories_parent_not_root')),
    );
    renderWithToasts(<CategoriesPage subNav={null} />);
    await user.click(await screen.findByRole('button', { name: `${copy.edit} شعر` }));
    await user.click(screen.getByRole('button', { name: copy.save }));

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.categories_parent_not_root),
    ).toBeInTheDocument();
  });

  it('locks the parent box of a category that has children', async () => {
    const user = userEvent.setup();

    serveTree();
    renderWithToasts(<CategoriesPage subNav={null} />);
    await user.click(await screen.findByRole('button', { name: `${copy.edit} روايات` }));

    expect(screen.getByLabelText(copy.categories.parent)).toBeDisabled();
    expect(screen.getByText(copy.categories.parentLocked)).toBeInTheDocument();
  });

  it('offers only root categories as parent', async () => {
    const user = userEvent.setup();

    serveTree();
    renderWithToasts(<CategoriesPage subNav={null} />);
    await user.click(await screen.findByRole('button', { name: `${copy.edit} شعر` }));

    const parent = screen.getByLabelText(copy.categories.parent);

    expect(within(parent).getByRole('option', { name: 'روايات' })).toBeInTheDocument();
    expect(within(parent).queryByRole('option', { name: 'تاريخية' })).not.toBeInTheDocument();
  });

  it('starts collapsed, shows the child count and opens a parent with its button', async () => {
    const user = userEvent.setup();

    serveTree();
    renderWithToasts(<CategoriesPage subNav={null} />);

    const toggle = await screen.findByRole('button', { name: `${copy.categories.expand} روايات` });

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getAllByText('روايات (1)').length).toBeGreaterThan(0);
    expect(screen.queryByText('تاريخية')).not.toBeInTheDocument();

    await user.click(toggle);

    expect(screen.getAllByText('تاريخية').length).toBeGreaterThan(0);
    expect(
      screen.getByRole('button', { name: `${copy.categories.collapse} روايات` }),
    ).toHaveAttribute('aria-expanded', 'true');
  });

  it('shows the reason when a category with children deleted', async () => {
    const user = userEvent.setup();

    serveTree();
    server.use(
      http.delete(`${BASE}/admin/categories/1`, () => problem(409, 'categories_has_children')),
    );
    renderWithToasts(<CategoriesPage subNav={null} />);
    await user.click(await screen.findByRole('button', { name: `${copy.delete} روايات` }));
    await user.click(await screen.findByRole('button', { name: copy.confirmDelete }));

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.categories_has_children),
    ).toBeInTheDocument();
  });
});

describe('publishers', () => {
  it('lists the publishers and marks the own house', async () => {
    server.use(
      http.get(`${BASE}/admin/publishers`, () =>
        HttpResponse.json(page([publisher(1, 'دار الأسمى', true), publisher(2, 'دار النيل')])),
      ),
    );
    renderWithToasts(<PublishersPage />);

    expect((await screen.findAllByText('دار الأسمى')).length).toBeGreaterThan(0);
    expect(screen.getAllByText(copy.publishers.own).length).toBeGreaterThan(0);
    expect(screen.getAllByText(copy.publishers.other).length).toBeGreaterThan(0);
  });

  it('shows the API message when a second own house is refused', async () => {
    const user = userEvent.setup();

    server.use(
      http.get(`${BASE}/admin/publishers`, () => HttpResponse.json(page([]))),
      http.post(`${BASE}/admin/publishers`, () => problem(409, 'publishers_own_taken')),
    );
    renderWithToasts(<PublishersPage />);
    await user.type(await screen.findByLabelText(startsWith(copy.publishers.name)), 'دار جديدة');
    await user.click(screen.getByRole('switch'));
    await user.click(screen.getByRole('button', { name: copy.save }));

    expect(
      await screen.findByText(messages.apiErrors.adminCodes.publishers_own_taken),
    ).toBeInTheDocument();
  });

  it('creates with a null description when it is empty', async () => {
    const user = userEvent.setup();
    const bodies: unknown[] = [];

    server.use(
      http.get(`${BASE}/admin/publishers`, () => HttpResponse.json(page([]))),
      http.post(`${BASE}/admin/publishers`, async ({ request }) => {
        bodies.push(await request.json());

        return HttpResponse.json(publisher(5, 'دار جديدة'), { status: 201 });
      }),
    );
    renderWithToasts(<PublishersPage />);
    await user.type(await screen.findByLabelText(startsWith(copy.publishers.name)), 'دار جديدة');
    await user.click(screen.getByRole('button', { name: copy.save }));

    await waitFor(() =>
      expect(bodies).toEqual([{ isOwn: false, name: 'دار جديدة', shortDescription: null }]),
    );
  });
});

describe('empty lists and the group tabs', () => {
  beforeEach(() => {
    mocks.permissions = ['Authors.Manage', 'Publishers.Manage'];
  });

  it('says there are no authors yet, not that a search found nothing', async () => {
    server.use(http.get(`${BASE}/admin/authors`, () => HttpResponse.json(page([]))));
    renderWithToasts(<AuthorsPage />);

    expect(await screen.findByText(copy.authors.empty)).toBeInTheDocument();
    expect(screen.getByText(copy.authors.emptyHint)).toBeInTheDocument();
    expect(screen.queryByText(messages.admin.table.emptyTitle)).not.toBeInTheDocument();
  });

  it('says there are no publishers yet and links the whole group', async () => {
    server.use(http.get(`${BASE}/admin/publishers`, () => HttpResponse.json(page([]))));
    renderWithToasts(<PublishersPage />);

    expect(await screen.findByText(copy.publishers.empty)).toBeInTheDocument();

    const tabs = within(screen.getByRole('navigation', { name: copy.subNavLabel }));

    expect(tabs.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '/admin/users',
      '/admin/team',
      '/admin/authors',
      '/admin/authors/new',
      '/admin/publishers',
    ]);
  });
});
