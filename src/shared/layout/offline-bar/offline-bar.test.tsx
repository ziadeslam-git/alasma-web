import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { axe } from '@/test/axe';

import { OfflineBar } from './offline-bar';

function setOnline(value: boolean) {
  vi.spyOn(window.navigator, 'onLine', 'get').mockReturnValue(value);
}

afterEach(() => vi.restoreAllMocks());

describe('OfflineBar', () => {
  it('draws nothing while online', () => {
    setOnline(true);
    render(<OfflineBar />);

    expect(screen.queryByRole('status')).toBeNull();
  });

  it('appears when the connection drops and goes away when it returns', async () => {
    setOnline(true);
    const { container } = render(<OfflineBar />);

    act(() => {
      setOnline(false);
      window.dispatchEvent(new Event('offline'));
    });

    expect(screen.getByRole('status')).toHaveTextContent(messages.site.offline);
    expect(await axe(container)).toHaveNoViolations();

    act(() => {
      setOnline(true);
      window.dispatchEvent(new Event('online'));
    });

    expect(screen.queryByRole('status')).toBeNull();
  });

  it('starts offline when the page is opened without a connection', () => {
    setOnline(false);
    render(<OfflineBar />);

    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});
