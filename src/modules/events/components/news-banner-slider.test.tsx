import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { server } from '@/mocks/server';
import { axe } from '@/test/axe';

import { getNewsBanners, type NewsBanner } from '../api/banners-api';
import { EventsView } from './events-view';
import { NewsBannerSlider } from './news-banner-slider';

const copy = messages.events;
const BANNERS: NewsBanner[] = [
  {
    alt: 'معرض الكتاب',
    buttonText: 'اعرف أكثر',
    imageUrl: 'https://img.test/1.jpg',
    linkUrl: '/books',
  },
  { alt: 'عرض الخريف', buttonText: null, imageUrl: 'https://img.test/2.jpg', linkUrl: null },
];
const scrollIntoView = vi.fn();

beforeEach(() => {
  scrollIntoView.mockReset();
  window.HTMLElement.prototype.scrollIntoView = scrollIntoView;
  window.matchMedia = vi
    .fn()
    .mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
});

describe('NewsBannerSlider', () => {
  it('shows every banner, links only the one with a link and a button, and has no axe violations', async () => {
    const { container } = render(<NewsBannerSlider banners={BANNERS} />);

    expect(screen.getByRole('heading', { name: 'معرض الكتاب' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'اعرف أكثر' })).toHaveAttribute('href', '/books');
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('moves with the arrows and the dots, without autoplay', async () => {
    render(<NewsBannerSlider banners={BANNERS} />);

    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: copy.banners.previous })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: copy.banners.next }));
    await userEvent.click(screen.getByRole('button', { name: `${copy.banners.goTo} 1` }));

    expect(scrollIntoView).toHaveBeenCalledTimes(2);
  });

  it('has no arrows or dots for a single banner', () => {
    render(<NewsBannerSlider banners={BANNERS.slice(0, 1)} />);

    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('news banners on the events page', () => {
  const view = (tab: 'all' | 'news') => (
    <EventsView banners={BANNERS} events={[]} page={1} tab={tab} />
  );

  it('draw only on the news tab', () => {
    const { rerender } = render(view('all'));

    expect(screen.queryByRole('region', { name: copy.banners.label })).toBeNull();

    rerender(view('news'));

    expect(screen.getByRole('region', { name: copy.banners.label })).toBeInTheDocument();
  });
});

describe('getNewsBanners', () => {
  it('returns the banners, or none when the API fails', async () => {
    const url = 'http://localhost/api/v1/banners';

    server.use(http.get(url, () => HttpResponse.json(BANNERS)));
    expect(await getNewsBanners({ origin: 'http://localhost' })).toEqual(BANNERS);

    server.use(http.get(url, () => HttpResponse.json({}, { status: 500 })));
    expect(await getNewsBanners({ origin: 'http://localhost' })).toEqual([]);
  });
});
