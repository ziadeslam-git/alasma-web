import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { ApiError } from '@/shared/lib/api';

import AccountError from '../../(account)/error';
import AdminError from './error';

describe.each([
  ['admin', AdminError],
  ['account', AccountError],
])('%s error boundary', (_name, Boundary) => {
  it('shows the retry, keeps no shell of its own and never prints the raw message', async () => {
    const reset = vi.fn();
    const { container } = render(<Boundary error={new Error('private detail')} reset={reset} />);

    expect(container.querySelector('header, main, footer')).toBeNull();
    expect(screen.queryByText('private detail')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: messages.site.footer.retry }));

    expect(reset).toHaveBeenCalledOnce();
  });

  it('shows the correlation id of a failed API call as the reference', () => {
    const error = new ApiError({ correlationId: 'corr-123', kind: 'problem', status: 500 });

    render(<Boundary error={error} reset={() => {}} />);

    expect(screen.getByText('corr-123')).toBeInTheDocument();
  });
});
