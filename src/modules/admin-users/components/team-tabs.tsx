'use client';

import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { useCan } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';

import styles from './users.module.css';

const team = messages.admin.teamPage;

export type TeamTab = 'admins' | 'publishers';

// The two tabs of the team: the admins and the staff of the external publishers. The publisher staff tab is for the
// owner and the developer (Roles.Manage), as its API is, so nobody else is shown that it exists.
export function TeamTabs({ current }: { current: TeamTab }) {
  const canSeePublishers = useCan(ADMIN_PERMISSIONS.rolesManage);

  return (
    <nav aria-label={team.tabsLabel} className={styles.subNav}>
      <Link
        aria-current={current === 'admins' ? 'page' : undefined}
        className={styles.subLink}
        href={`${routes.admin}/team`}
      >
        {team.tabs.admins}
      </Link>
      {canSeePublishers ? (
        <Link
          aria-current={current === 'publishers' ? 'page' : undefined}
          className={styles.subLink}
          href={`${routes.admin}/team/publishers`}
        >
          {team.tabs.publishers}
        </Link>
      ) : null}
    </nav>
  );
}
