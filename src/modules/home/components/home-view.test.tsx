import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import * as featureConfig from '@/shared/config/features';
import type { BookCardItem, CategoryNode } from '@/modules/catalog';
import { FeatureFlagsProvider, resolveFeatureFlags } from '@/shared/config/feature-flags';
import { axe } from '@/test/axe';

import type { HomeData } from '../types';
import { HomeView } from './home-view';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }));

vi.mock('@/modules/cart', () => ({
  AddToCartButton: ({ title }: { title: string }) => <button type="button" aria-label={title} />,
}));

const sampleCategories: readonly CategoryNode[] = [
  {
    id: 1,
    slug: 'novels',
    name: messages.devHome.categories.novels,
    imageUrl: null,
    bookCount: 0,
    children: [],
  },
  {
    id: 2,
    slug: 'poetry',
    name: messages.devHome.categories.poetry,
    imageUrl: null,
    bookCount: 0,
    children: [],
  },
];

const sampleBooks: readonly BookCardItem[] = [
  {
    id: 1,
    slug: 'book-1',
    title: messages.devCatalog.fixtures.discountedTitle,
    authors: [messages.devCatalog.fixtures.discountedAuthor],
    coverImageUrl: null,
    price: 80,
    finalPrice: 65,
    discountPercent: 20,
    stockStatus: 'InStock',
    isFeatured: true,
    isNew: true,
    isOwn: false,
  },
  {
    id: 2,
    slug: 'book-2',
    title: messages.devCatalog.fixtures.plainTitle,
    authors: [messages.devCatalog.fixtures.plainAuthor],
    coverImageUrl: null,
    price: 50,
    finalPrice: 50,
    discountPercent: 0,
    stockStatus: 'InStock',
    isFeatured: false,
    isNew: true,
    isOwn: false,
  },
];

const sampleEvent = {
  title: messages.devHome.eventFixture.title,
  slug: 'event-1',
  imageUrl: null,
  location: messages.devHome.eventFixture.location,
  startsAt: '2026-12-05T16:00:00Z',
  endsAt: null,
  summary: messages.devHome.eventFixture.summary,
};

// The heart needs the session and the toasts, which belong to the wishlist module's own tests.
vi.mock('@/modules/wishlist', () => ({ WishlistHeart: () => null }));
vi.mock('./home-recommended', () => ({ HomeRecommended: () => null }));

function buildTestHomeData(state: 'ok' | 'partial' | 'empty' | 'error'): HomeData {
  switch (state) {
    case 'empty':
      return {
        categories: { items: [], status: 'empty' },
        featured: { items: [], status: 'empty' },
        newArrivals: { items: [], status: 'empty' },
        events: { items: [], status: 'empty' },
        bestSellers: { items: [], status: 'empty' },
        banners: { items: [], status: 'empty' },
        quote: { items: [], status: 'empty' },
      };
    case 'error':
      return {
        categories: { items: [], status: 'error' },
        featured: { items: [], status: 'error' },
        newArrivals: { items: [], status: 'error' },
        events: { items: [], status: 'error' },
        bestSellers: { items: [], status: 'error' },
        banners: { items: [], status: 'empty' },
        quote: { items: [], status: 'empty' },
      };
    case 'partial':
      return {
        categories: { items: sampleCategories, status: 'ok' },
        featured: { items: sampleBooks, status: 'ok' },
        newArrivals: { items: [], status: 'error' },
        events: { items: [], status: 'empty' },
        bestSellers: { items: [], status: 'empty' },
        banners: { items: [], status: 'empty' },
        quote: { items: [], status: 'empty' },
      };
    default:
      return {
        categories: { items: sampleCategories, status: 'ok' },
        featured: { items: sampleBooks, status: 'ok' },
        newArrivals: { items: sampleBooks, status: 'ok' },
        events: { items: [sampleEvent], status: 'ok' },
        bestSellers: { items: sampleBooks, status: 'ok' },
        banners: { items: [], status: 'empty' },
        quote: { items: [], status: 'empty' },
      };
  }
}

describe('HomeView', () => {
  it('renders exactly one h1, h2 headings per section, live category and book links, and passes axe in ok state', async () => {
    const data = buildTestHomeData('ok');
    const { container } = render(<HomeView data={data} />);

    const h1s = screen.getAllByRole('heading', { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveTextContent(messages.home.manifesto.wordOne);

    expect(
      screen.getByRole('heading', { level: 2, name: messages.home.categories.heading }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: messages.home.newArrivals.heading }),
    ).toBeInTheDocument();
    // task 57b: no featured shelf until there is a book-of-the-month API, even though the data has featured books
    expect(screen.queryByRole('heading', { name: messages.home.featured.heading })).toBeNull();

    expect(screen.getByRole('link', { name: messages.devHome.categories.novels })).toHaveAttribute(
      'href',
      '/categories/novels',
    );

    const storeLinks = screen.getAllByRole('link', { name: messages.home.newArrivals.viewAll });
    expect(storeLinks.length).toBeGreaterThanOrEqual(2);
    // the shelf links to the store; the trending band's own link goes to the best sellers page (Task 95)
    expect(storeLinks.map((link) => link.getAttribute('href')).sort()).toEqual([
      '/bestsellers',
      '/books',
    ]);

    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows the frame sections that have no API inert and labelled, with no link inside (task 57)', () => {
    const { container } = render(<HomeView data={buildTestHomeData('ok')} />);

    const dimmed = Array.from(container.querySelectorAll('[data-feature]'));
    expect(dimmed.map((node) => node.getAttribute('data-feature'))).toEqual(['event-register']);
    for (const node of dimmed) {
      expect(node).toHaveAttribute('inert');
      expect(node.querySelector('a')).toBeNull();
      expect(node).toHaveTextContent(messages.site.soon);
    }
    // the live parts stay: the publish call to action links to the packages page (Task 94)
    expect(screen.getByRole('link', { name: messages.home.manifesto.publishCta })).toHaveAttribute(
      'href',
      '/publish',
    );
    expect(
      screen.getByRole('link', { name: new RegExp(messages.home.showcase.newReleasesTitle) }),
    ).toBeInTheDocument();
  });

  it('shows the nearest upcoming event from the API, without a date line, and a dimmed register action (Task 93)', () => {
    render(<HomeView data={buildTestHomeData('ok')} />);

    expect(
      screen.getByRole('heading', { name: messages.devHome.eventFixture.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(messages.devHome.eventFixture.summary)).toBeInTheDocument();
    // the design has no date or location line on this card
    expect(screen.queryByText(messages.devHome.eventFixture.location)).toBeNull();
    expect(document.querySelector('[data-feature="event-register"]')).toHaveAttribute('inert');
  });

  it('shows the best sellers band with links, the price of the highlighted one and a link to the full page (Task 95)', () => {
    const base = buildTestHomeData('ok');
    const first = sampleBooks[0] as BookCardItem;
    const items = [1, 2, 3, 4, 5].map((id) => ({ ...first, id, slug: `best-${id}` }));
    render(<HomeView data={{ ...base, bestSellers: { items, status: 'ok' } }} />);

    const heading = screen.getByRole('heading', { name: messages.home.trending.heading });
    const band = heading.closest('section') as HTMLElement;
    const links = within(band).getAllByRole('link');
    expect(links.at(-1)).toHaveAttribute('href', '/bestsellers');
    expect(
      links.slice(0, -1).every((link) => link.getAttribute('href')?.startsWith('/books/')),
    ).toBe(true);
    expect(within(band).getAllByText(/ج\.م/)).toHaveLength(1);
  });

  it('leaves the best sellers band out when there are none (Task 95)', () => {
    render(<HomeView data={buildTestHomeData('empty')} />);

    expect(screen.queryByRole('heading', { name: messages.home.trending.heading })).toBeNull();
  });

  it('leaves the event card out when there is no upcoming event or the call failed (Task 93)', () => {
    for (const state of ['empty', 'error'] as const) {
      const { unmount } = render(<HomeView data={buildTestHomeData(state)} />);
      expect(
        screen.queryByRole('heading', { name: messages.devHome.eventFixture.title }),
      ).toBeNull();
      expect(document.querySelector('[data-feature="event-register"]')).toBeNull();
      unmount();
    }
  });

  it('drops the soon wrapper once a feature is live', () => {
    const stateSpy = vi
      .spyOn(featureConfig, 'getFeatureState')
      .mockImplementation((key) => (key === 'home-editor-pick' ? 'live' : 'soon'));
    const book = sampleBooks[0] as BookCardItem;
    const editorsPick = { book, title: 'Picked title', text: 'Picked text' };
    render(
      <HomeView
        data={{
          ...buildTestHomeData('ok'),
          highlights: { bookOfTheMonth: null, editorsPick, teamPicks: [] },
        }}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Picked title' })).toBeInTheDocument();
    expect(document.querySelector('[data-feature="home-editor-pick"]')).toBeNull();
    stateSpy.mockRestore();
  });

  it('renders the empty state for empty sections and an error state with retry for failed ones, and passes axe', async () => {
    const emptyData = buildTestHomeData('empty');
    const { container, rerender } = render(<HomeView data={emptyData} />);

    expect(
      screen.getByRole('heading', { level: 3, name: messages.home.categories.emptyTitle }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: messages.home.newArrivals.emptyTitle }),
    ).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();

    // Task 67: a failed section is an error state with a retry, never the "nothing here yet" empty state
    const errorData = buildTestHomeData('error');
    rerender(<HomeView data={errorData} />);
    expect(
      screen.getByRole('heading', { level: 3, name: messages.home.categories.errorTitle }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('heading', { level: 3, name: messages.home.booksErrorTitle }),
    ).toHaveLength(1);
    for (const emptyTitle of [
      messages.home.categories.emptyTitle,
      messages.home.newArrivals.emptyTitle,
    ]) {
      expect(screen.queryByRole('heading', { level: 3, name: emptyTitle })).toBeNull();
    }
    expect(screen.getAllByRole('button', { name: messages.site.loadError.retry })).toHaveLength(2);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders the partial state (one section failing, two ok) and passes axe', async () => {
    const partialData = buildTestHomeData('partial');
    const { container } = render(<HomeView data={partialData} />);

    expect(screen.getByText(messages.devHome.categories.novels)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: messages.home.booksErrorTitle }),
    ).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('HomeView banners and quote of the day', () => {
  const empty = { items: [], status: 'empty' as const };
  const base: HomeData = {
    banners: empty,
    quote: empty,
    categories: empty,
    featured: empty,
    newArrivals: empty,
    events: empty,
    bestSellers: empty,
  };

  it('renders nothing for them when the API has none', () => {
    render(<HomeView data={base} />);

    expect(screen.queryByRole('region', { name: messages.home.banners.label })).toBeNull();
    // The header link jumps to the quote section, so it stays and says there is no quote yet.
    expect(screen.getByRole('heading', { name: messages.home.quoteOfDay.heading })).toHaveAttribute(
      'id',
      'home-quote-heading',
    );
    expect(screen.getByText(messages.home.quoteOfDay.empty)).toBeInTheDocument();
  });

  const renderLive = (data: HomeData) =>
    render(
      <FeatureFlagsProvider
        value={{ ...resolveFeatureFlags(null), 'home-banners': 'live', 'home-quotes': 'live' }}
      >
        <HomeView data={data} />
      </FeatureFlagsProvider>,
    );

  it('links a banner only to a safe address and shows its button text', () => {
    renderLive({
      ...base,
      banners: {
        status: 'ok',
        items: [
          { alt: 'first', imageUrl: '/a.jpg', linkUrl: '/books', buttonText: 'go' },
          { alt: 'second', imageUrl: '/b.jpg', linkUrl: 'javascript:alert(1)' },
          { alt: 'third', imageUrl: '/c.jpg', linkUrl: '//evil.test' },
        ],
      },
    });

    const section = screen.getByRole('region', { name: messages.home.banners.label });
    const links = within(section).getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute('href', '/books');
    expect(links[0]).toHaveTextContent('go');
  });

  it('shows the quote with its speaker and the book link', () => {
    renderLive({
      ...base,
      quote: {
        status: 'ok',
        items: [{ text: 'words', speaker: 'someone', link: { type: 'Book', slug: 'b-1' } }],
      },
    });

    expect(screen.getByText('words')).toBeInTheDocument();
    expect(screen.getByText('someone')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: messages.home.quoteOfDay.bookLink })).toHaveAttribute(
      'href',
      '/books/b-1',
    );
  });

  it('draws the stores teaser with the count and cities, and nothing without points', () => {
    const stores = [
      { city: 'القاهرة', id: 1 },
      { city: 'الإسكندرية', id: 2 },
      { city: 'القاهرة', id: 3 },
    ];
    const { rerender } = render(<HomeView data={{ ...base, sections: ['stores'], stores }} />);

    expect(screen.getByRole('heading', { name: messages.home.stores.heading })).toBeInTheDocument();
    expect(screen.getByText('الإسكندرية')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: messages.home.stores.cta })).toHaveAttribute(
      'href',
      '/where-to-find',
    );

    rerender(<HomeView data={{ ...base, sections: ['stores'], stores: [] }} />);

    expect(screen.queryByRole('heading', { name: messages.home.stores.heading })).toBeNull();
  });

  it('draws the sections in the admin order and leaves the hidden ones out', () => {
    const highlights = { bookOfTheMonth: null, editorsPick: null, teamPicks: [...sampleBooks] };

    render(<HomeView data={{ ...base, highlights, sections: ['team_picks', 'new_arrivals'] }} />);

    const picks = screen.getByRole('heading', { name: messages.home.teamPicks.heading });
    const arrivals = screen.getByRole('heading', { name: messages.home.newArrivals.heading });

    expect(picks.compareDocumentPosition(arrivals) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.queryByRole('heading', { name: messages.home.quoteOfDay.heading })).toBeNull();
    expect(screen.queryByRole('heading', { name: messages.home.categories.heading })).toBeNull();
  });

  it('draws the team picks as book links in the owner order, and nothing when none are chosen', () => {
    const picks = [...sampleBooks].reverse();
    const highlights = { bookOfTheMonth: null, editorsPick: null, teamPicks: picks };
    const { rerender } = render(
      <HomeView data={{ ...base, highlights, sections: ['team_picks'] }} />,
    );

    const section = screen
      .getByRole('heading', { name: messages.home.teamPicks.heading })
      .closest('section') as HTMLElement;

    expect(
      within(section)
        .getAllByRole('link')
        .map((link) => link.getAttribute('href')),
    ).toEqual(picks.map((book) => `/books/${book.slug}`));

    rerender(<HomeView data={{ ...base, sections: ['team_picks'] }} />);

    expect(screen.queryByRole('heading', { name: messages.home.teamPicks.heading })).toBeNull();
  });
});
