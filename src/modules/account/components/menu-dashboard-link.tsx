'use client';

import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { useAuth } from '@/modules/auth';
import { hasStaffRole } from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';

// Task 37 (an addition outside the design frames): the dashboard row at the top of the phone menu, for staff only.
// Nothing while the session loads, for guests and for customers; the role comes from GET /me through the session.
export function MenuDashboardLink() {
  const { status, user } = useAuth();
  if (status !== 'authenticated' || !user || !hasStaffRole(user.roles)) return null;
  return <Link href={routes.admin}>{messages.account.dashboard}</Link>;
}
