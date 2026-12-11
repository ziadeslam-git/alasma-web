'use client';

import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { adminTeamMemberRoute } from '@/shared/config/routes';
import { formatDate } from '@/shared/lib/format';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';

import type { UserListItem } from '../api/users-api';
import { RoleLabel } from './role-label';
import { UserAvatar } from './user-avatar';
import styles from './users.module.css';

const copy = messages.admin.usersPage;
const team = messages.admin.teamPage;
// A date the API did not send (createdAt is nullable) is a dash, never "Invalid Date".
const NO_DATE = '—';

export type TeamColumnsOptions = {
  canOpenPermissions: (user: UserListItem) => boolean;
  canRemove: (user: UserListItem) => boolean;
  canToggle: (user: UserListItem) => boolean;
  onRemove: (user: UserListItem) => void;
  onToggle: (user: UserListItem) => void;
  onView: (user: UserListItem) => void;
};

// The team table: the account (avatar, name, email), phone, role, status, the date the account was created and the
// actions. The list item has no last login (only the details do), so that date is in the details panel the eye opens.
// The status and remove buttons show only when the role rules allow them; the API refuses the rest anyway.
export function buildTeamColumns({
  canOpenPermissions,
  canRemove,
  canToggle,
  onRemove,
  onToggle,
  onView,
}: TeamColumnsOptions): DataTableColumn<UserListItem>[] {
  return [
    {
      cell: (user) => (
        <div className={styles.cellUser}>
          <UserAvatar name={user.name} />
          <div>
            <b>{user.name}</b>
            <small className={styles.email} dir="ltr">
              {user.email}
            </small>
          </div>
        </div>
      ),
      header: copy.columns.user,
      id: 'user',
      isPrimary: true,
    },
    {
      cell: (user) =>
        user.phone ? (
          <span className={styles.email} dir="ltr">
            {user.phone}
          </span>
        ) : (
          NO_DATE
        ),
      header: copy.columns.phone,
      id: 'phone',
      priority: 'low',
    },
    {
      cell: (user) => <RoleLabel role={user.role} />,
      header: copy.columns.role,
      id: 'role',
    },
    {
      cell: (user) => (
        <span className={`${styles.chip} ${user.isActive ? styles.chipOk : styles.chipNo}`}>
          {user.isActive ? copy.status.active : copy.status.inactive}
        </span>
      ),
      header: copy.columns.status,
      id: 'status',
    },
    {
      cell: (user) => (user.createdAt ? formatDate(user.createdAt) : NO_DATE),
      header: copy.columns.createdAt,
      id: 'createdAt',
      priority: 'low',
    },
    {
      cell: (user) => (
        <div className={styles.acts}>
          <button
            aria-label={`${copy.actions.view}: ${user.name}`}
            className={styles.iconButton}
            type="button"
            onClick={() => onView(user)}
          >
            <Icon name="eye" size="sm" />
          </button>
          {canOpenPermissions(user) ? (
            <Link
              aria-label={`${team.permissionsOf}: ${user.name}`}
              className={styles.iconButton}
              href={adminTeamMemberRoute(user.id)}
            >
              <Icon name="settings" size="sm" />
            </Link>
          ) : null}
          {canToggle(user) ? (
            <button
              aria-label={`${user.isActive ? copy.actions.disable : copy.actions.enable}: ${user.name}`}
              className={styles.iconButton}
              type="button"
              onClick={() => onToggle(user)}
            >
              <Icon name={user.isActive ? 'lock' : 'check-c'} size="sm" />
            </button>
          ) : null}
          {canRemove(user) ? (
            <button
              aria-label={`${team.remove.action}: ${user.name}`}
              className={styles.iconButton}
              type="button"
              onClick={() => onRemove(user)}
            >
              <Icon name="trash" size="sm" />
            </button>
          ) : null}
        </div>
      ),
      header: copy.columns.actions,
      id: 'actions',
      isActions: true,
    },
  ];
}
