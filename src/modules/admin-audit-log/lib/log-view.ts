import type { AuditAction, EmailStatus } from '../api/audit-api';

export const LOG_VIEWS = ['audit', 'emails'] as const;
export type LogView = (typeof LOG_VIEWS)[number];
export const AUDIT_ACTIONS: readonly AuditAction[] = ['Create', 'Update', 'Delete', 'StatusChange'];
export const EMAIL_STATUSES: readonly EmailStatus[] = ['Queued', 'Sent', 'Failed'];
// The API refuses a longer range (400) and shows the last 92 days when there are no dates.
export const MAX_RANGE_DAYS = 92;

export function isLogView(value: string | undefined): value is LogView {
  return LOG_VIEWS.includes(value as LogView);
}

export function isAuditAction(value: string | undefined): value is AuditAction {
  return AUDIT_ACTIONS.includes(value as AuditAction);
}

export function isEmailStatus(value: string | undefined): value is EmailStatus {
  return EMAIL_STATUSES.includes(value as EmailStatus);
}

// The retry button shows only for a Failed row the API says can be retried.
export function canRetryRow(item: { canRetry: boolean; status: EmailStatus }): boolean {
  return item.canRetry && item.status === 'Failed';
}
