import { describe, expect, it } from 'vitest';

import { canRetryRow, isAuditAction, isEmailStatus, isLogView, MAX_RANGE_DAYS } from './log-view';

describe('log view helpers', () => {
  it('knows the two views, the actions and the statuses', () => {
    expect(isLogView('audit')).toBe(true);
    expect(isLogView('emails')).toBe(true);
    expect(isLogView('x')).toBe(false);
    expect(isAuditAction('StatusChange')).toBe(true);
    expect(isAuditAction('Nope')).toBe(false);
    expect(isEmailStatus('Failed')).toBe(true);
    expect(isEmailStatus(undefined)).toBe(false);
  });

  it('allows 92 days at most', () => {
    expect(MAX_RANGE_DAYS).toBe(92);
  });

  it('retries only a Failed row the API allows', () => {
    expect(canRetryRow({ canRetry: true, status: 'Failed' })).toBe(true);
    expect(canRetryRow({ canRetry: false, status: 'Failed' })).toBe(false);
    expect(canRetryRow({ canRetry: true, status: 'Sent' })).toBe(false);
  });
});
