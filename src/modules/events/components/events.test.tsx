import { render, screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';

import { getEvent, getEvents, normalizeEventSlug, type EventEntry } from '../api/events-api';
import { EventDetailsView } from './event-details-view';
import { EventsView, getEventsPageCount } from './events-view';

const copy = messages.events;
const ORIGIN = 'http://localhost';
const LIST = `${ORIGIN}/api/v1/events`;

const event = (n: number, isUpcoming = false): EventEntry => ({
  endsAt: null,
  imageUrl: null,
  isUpcoming,
  location: null,
  slug: `event-${n}`,
  startsAt: '2026-11-05T16:00:00Z',
  summary: `ملخص ${n}`,
  title: `حدث رقم ${n}`,
});

describe('events data', () => {
  it('lists what is coming first, then what passed', async () => {
    server.use(
      http.get(LIST, ({ request }) => {
        const when = new URL(request.url).searchParams.get('when');

        return HttpResponse.json({
          items: [event(when === 'upcoming' ? 1 : 2)],
          totalPages: 1,
        });
      }),
    );

    const events = await getEvents({ origin: ORIGIN });

    expect(events?.map((item) => [item.slug, item.isUpcoming])).toEqual([
      ['event-1', true],
      ['event-2', false],
    ]);
  });

  it('answers null while the feature is off or the event is unknown', async () => {
    server.use(
      http.get(LIST, () => new HttpResponse(null, { status: 404 })),
      http.get(`${LIST}/missing`, () => new HttpResponse(null, { status: 404 })),
    );

    expect(await getEvents({ origin: ORIGIN })).toBeNull();
    expect(await getEvent('missing', { origin: ORIGIN })).toBeNull();
    expect(normalizeEventSlug('a'.repeat(351))).toBeNull();
  });
});

describe('EventsView', () => {
  const events = [event(1, true), ...Array.from({ length: 8 }, (_, i) => event(i + 2))];

  it('features the nearest upcoming event and pages the rest by six', () => {
    render(<EventsView events={events} page={1} />);

    expect(screen.getByRole('heading', { level: 2, name: 'حدث رقم 1' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(6);
    expect(getEventsPageCount(events)).toBe(2);

    const pages = within(screen.getByRole('navigation', { name: copy.pagination }));

    expect(pages.getByRole('link', { name: '2' })).toHaveAttribute('href', '/events?page=2');
  });

  it('shows no featured card on the second page, and an empty state with nothing', () => {
    const { unmount } = render(<EventsView events={events} page={2} />);

    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2);
    unmount();
    render(<EventsView events={[]} page={1} />);

    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
  });
});

describe('EventDetailsView', () => {
  it('shows Cairo date and time and keeps the book button inert', () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-01T00:00:00Z') });
    render(
      <EventDetailsView event={{ ...event(1), description: 'سطر أول\n\nسطر ثان', summary: '' }} />,
    );

    expect(screen.getByText('الخميس، 5 نوفمبر')).toBeInTheDocument();
    expect(screen.getByText('6:00 مساءً')).toBeInTheDocument();
    expect(screen.getByText('سطر ثان')).toBeInTheDocument();
    expect(screen.getByText(copy.noLocation)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: copy.orderBook })).not.toBeInTheDocument();
    vi.useRealTimers();
  });
});
