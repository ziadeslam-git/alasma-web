import { describe, expect, it } from 'vitest';

import { isRequestStatus, nextStatuses, REQUEST_STATUSES } from './transitions';

describe('request status moves', () => {
  it('allows only the moves the API allows', () => {
    expect(nextStatuses('New')).toEqual(['Contacted', 'Rejected']);
    expect(nextStatuses('Contacted')).toEqual(['Accepted', 'Rejected']);
    expect(nextStatuses('Accepted')).toEqual(['Completed']);
    expect(nextStatuses('Rejected')).toEqual([]);
    expect(nextStatuses('Completed')).toEqual([]);
  });

  it('knows the five statuses and nothing else', () => {
    expect(REQUEST_STATUSES).toHaveLength(5);
    expect(isRequestStatus('Accepted')).toBe(true);
    expect(isRequestStatus('accepted')).toBe(false);
    expect(isRequestStatus(undefined)).toBe(false);
  });
});
