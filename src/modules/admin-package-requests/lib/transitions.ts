import type { RequestStatus } from '../api/requests-api';

export const REQUEST_STATUSES = [
  'New',
  'Contacted',
  'Accepted',
  'Rejected',
  'Completed',
] as const satisfies readonly RequestStatus[];

export const NOTES_MAX_LENGTH = 1000;

const NEXT: Record<RequestStatus, readonly RequestStatus[]> = {
  Accepted: ['Completed'],
  Completed: [],
  Contacted: ['Accepted', 'Rejected'],
  New: ['Contacted', 'Rejected'],
  Rejected: [],
};

// The moves the API allows from a status (New -> Contacted | Rejected, Contacted -> Accepted | Rejected, Accepted ->
// Completed). The buttons come from this, never from a guess; the API still answers 422 for anything else.
export function nextStatuses(status: RequestStatus): readonly RequestStatus[] {
  return NEXT[status];
}

export function isRequestStatus(value: string | undefined): value is RequestStatus {
  return REQUEST_STATUSES.some((status) => status === value);
}
