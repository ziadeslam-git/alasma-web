'use client';

import messages from '@/i18n/messages/ar.json';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';

import type { PublisherStaff } from '../api/publisher-staff-api';
import { UserAvatar } from './user-avatar';
import styles from './users.module.css';

const copy = messages.admin.usersPage;
const pub = messages.admin.teamPage.publishers;
const NO_VALUE = '—';

export type PublisherStaffColumnsOptions = {
  canManage: boolean;
  onActivity: (staff: PublisherStaff) => void;
  onLink: (staff: PublisherStaff) => void;
  onToggle: (staff: PublisherStaff) => void;
};

// The table of the publisher staff: the account (avatar, name, email), phone, the linked publishers as chips, status and
// the actions (change the publishers; disable or enable the account, both for Users.Manage).
export function buildPublisherStaffColumns({
  canManage,
  onActivity,
  onLink,
  onToggle,
}: PublisherStaffColumnsOptions): DataTableColumn<PublisherStaff>[] {
  return [
    {
      cell: (staff) => (
        <div className={styles.cellUser}>
          <UserAvatar name={staff.name} />
          <div>
            <b>{staff.name}</b>
            <small className={styles.email} dir="ltr">
              {staff.email}
            </small>
          </div>
        </div>
      ),
      header: copy.columns.user,
      id: 'user',
      isPrimary: true,
    },
    {
      cell: (staff) =>
        staff.phone ? (
          <span className={styles.email} dir="ltr">
            {staff.phone}
          </span>
        ) : (
          NO_VALUE
        ),
      header: copy.columns.phone,
      id: 'phone',
      priority: 'low',
    },
    {
      cell: (staff) =>
        staff.publishers.length === 0 ? (
          NO_VALUE
        ) : (
          <ul aria-label={pub.columns.publishers} className={styles.publisherChips}>
            {staff.publishers.map((publisher) => (
              <li key={publisher.id} className={`${styles.chip} ${styles.chipIn}`}>
                {publisher.name}
              </li>
            ))}
          </ul>
        ),
      header: pub.columns.publishers,
      id: 'publishers',
    },
    {
      cell: (staff) => (
        <span className={`${styles.chip} ${staff.isActive ? styles.chipOk : styles.chipNo}`}>
          {staff.isActive ? copy.status.active : copy.status.inactive}
        </span>
      ),
      header: copy.columns.status,
      id: 'status',
    },
    {
      cell: (staff) => (
        <div className={styles.acts}>
          <button
            aria-label={`${pub.activity.action}: ${staff.name}`}
            className={styles.iconButton}
            type="button"
            onClick={() => onActivity(staff)}
          >
            <Icon name="eye" size="sm" />
          </button>
          {canManage ? (
            <>
              <button
                aria-label={`${pub.linkAction}: ${staff.name}`}
                className={styles.iconButton}
                type="button"
                onClick={() => onLink(staff)}
              >
                <Icon name="lib" size="sm" />
              </button>
              <button
                aria-label={`${staff.isActive ? copy.actions.disable : copy.actions.enable}: ${staff.name}`}
                className={styles.iconButton}
                type="button"
                onClick={() => onToggle(staff)}
              >
                <Icon name={staff.isActive ? 'lock' : 'check-c'} size="sm" />
              </button>
            </>
          ) : null}
        </div>
      ),
      header: copy.columns.actions,
      id: 'actions',
      isActions: true,
    },
  ];
}
