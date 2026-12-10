'use client';

import messages from '@/i18n/messages/ar.json';
import { formatDate, formatMoney, formatNumber } from '@/shared/lib/format';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';

import type { UserListItem } from '../api/users-api';
import { UserAvatar } from './user-avatar';
import { RoleLabel } from './role-label';
import { SoonCheckbox } from '@/shared/ui/soon';
import styles from './users.module.css';

const copy = messages.admin.usersPage;
// A date the API did not send (createdAt is nullable) is a dash, never "Invalid Date".
const NO_DATE = '—';

export type UserColumnsOptions = {
  canMessage: (user: UserListItem) => boolean;
  canToggle: (user: UserListItem) => boolean;
  onMessage: (user: UserListItem) => void;
  onToggle: (user: UserListItem) => void;
  onView: (user: UserListItem) => void;
};

// The columns of design/AdmUsers.dc.html: select box, customer (avatar, name, email), status and the actions. The list item carries the
// governorate, the orders count and the total spent, besides the phone, the role, the email confirmation and the
// registration date. The select
// boxes are drawn inert (no bulk endpoint); the mail button writes to a customer with a confirmed email. Names, emails and phones are only rendered.
export function buildUserColumns({
  canMessage,
  canToggle,
  onMessage,
  onToggle,
  onView,
}: UserColumnsOptions): DataTableColumn<UserListItem>[] {
  return [
    {
      cell: () => <SoonCheckbox ariaLabel={copy.selectRow} className={styles.checkbox} />,
      header: copy.selectRow,
      headerContent: <SoonCheckbox ariaLabel={copy.selectAll} className={styles.checkbox} />,
      id: 'select',
      isSelection: true,
    },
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
      cell: (user) => user.governorate ?? NO_DATE,
      header: copy.columns.governorate,
      id: 'governorate',
      priority: 'low',
    },
    {
      cell: (user) => formatNumber(user.ordersCount),
      header: copy.columns.orders,
      id: 'orders',
      priority: 'low',
    },
    {
      cell: (user) => formatMoney(user.totalSpent),
      header: copy.columns.spent,
      id: 'spent',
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
      cell: (user) => (
        <span className={`${styles.chip} ${user.emailConfirmed ? styles.chipIn : styles.chipGray}`}>
          {user.emailConfirmed ? copy.emailConfirmed : copy.emailPending}
        </span>
      ),
      header: copy.columns.confirmed,
      id: 'confirmed',
      priority: 'low',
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
          <button
            aria-label={`${copy.actions.message}: ${user.name}`}
            className={styles.iconButton}
            disabled={!canMessage(user)}
            title={canMessage(user) ? copy.actions.message : copy.message.unavailable}
            type="button"
            onClick={() => onMessage(user)}
          >
            <Icon name="mail" size="sm" />
          </button>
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
        </div>
      ),
      header: copy.columns.actions,
      id: 'actions',
      isActions: true,
    },
  ];
}
