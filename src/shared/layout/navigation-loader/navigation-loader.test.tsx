import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { endNavigation, startNavigation } from '@/shared/lib/navigation/pending-navigation';

import { NAVIGATION_LOADER_DELAY_MS, NavigationLoader } from './navigation-loader';

let pathname = '/';
vi.mock('next/navigation', () => ({ usePathname: () => pathname }));

const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
const go = (url: string) => act(() => startNavigation(url));

beforeEach(() => {
  vi.useFakeTimers();
  pathname = '/';
});

afterEach(() => {
  endNavigation();
  vi.useRealTimers();
});

describe('NavigationLoader', () => {
  it('appears only when the next page is slow', () => {
    render(<NavigationLoader />);

    go('/books');
    advance(NAVIGATION_LOADER_DELAY_MS - 1);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    advance(1);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('leaves when the new page renders', () => {
    const view = render(<NavigationLoader />);
    go('/books');
    advance(NAVIGATION_LOADER_DELAY_MS);

    pathname = '/books';
    view.rerender(<NavigationLoader />);

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('ignores a change of the query only', () => {
    render(<NavigationLoader />);

    go('/?page=2');
    advance(NAVIGATION_LOADER_DELAY_MS);

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
