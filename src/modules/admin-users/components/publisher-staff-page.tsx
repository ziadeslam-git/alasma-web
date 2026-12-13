'use client';

import { useMemo, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission, useCan } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { DataTable } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';
import { useToast } from '@/shared/ui/toast';

import type { PublisherStaff } from '../api/publisher-staff-api';
import { usePublisherStaff } from '../hooks/use-publisher-staff';
import { buildPublisherStaffColumns } from './publisher-staff-columns';
import { PublisherStaffModal } from './publisher-staff-modal';
import { StaffActivityDrawer } from './staff-activity-drawer';
import { StatusToggleDialog, type ToggleTarget } from './status-toggle-dialog';
import { TeamTabs } from './team-tabs';
import { UsersSubNav } from './users-sub-nav';
import styles from './users.module.css';

const pub = messages.admin.teamPage.publishers;

function PublisherStaffList() {
  const { data, error, isLoading, reload } = usePublisherStaff();
  const canManage = useCan(ADMIN_PERMISSIONS.usersManage);
  const { show } = useToast();
  const [isAddOpen, setAddOpen] = useState(false);
  const [linking, setLinking] = useState<PublisherStaff | null>(null);
  const [toggleTarget, setToggleTarget] = useState<ToggleTarget | null>(null);
  const [viewing, setViewing] = useState<PublisherStaff | null>(null);
  const columns = useMemo(
    () =>
      buildPublisherStaffColumns({
        canManage,
        onActivity: setViewing,
        onLink: setLinking,
        onToggle: (staff) => setToggleTarget({ id: staff.id, isActive: staff.isActive }),
      }),
    [canManage],
  );

  return (
    <section className={styles.page}>
      <UsersSubNav current="team" />
      <TeamTabs current="publishers" />
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{pub.title}</h1>
          <p className={styles.subtitle}>{pub.subtitle}</p>
        </div>
        <div className={styles.actionsRow}>
          <button className={styles.primaryButton} type="button" onClick={() => setAddOpen(true)}>
            <Icon name="plus" size="sm" />
            {pub.add}
          </button>
        </div>
      </header>
      <p className={styles.panelNote} role="note">
        {pub.panelNote}
      </p>
      <div className={styles.panel}>
        <DataTable
          columns={columns}
          getRowKey={(staff) => String(staff.id)}
          isError={error !== null}
          isLoading={isLoading}
          rows={data ?? []}
          skeletonRows={3}
          onRetry={reload}
        />
      </div>
      {viewing ? (
        <StaffActivityDrawer id={viewing.id} name={viewing.name} onClose={() => setViewing(null)} />
      ) : null}
      {isAddOpen ? (
        <PublisherStaffModal
          onClose={() => setAddOpen(false)}
          onDone={() => {
            setAddOpen(false);
            show(pub.created, { closeLabel: messages.admin.toastClose, kind: 'success' });
            reload();
          }}
        />
      ) : null}
      {linking ? (
        <PublisherStaffModal
          existing={{
            id: linking.id,
            name: linking.name,
            publisherIds: linking.publishers.map((publisher) => publisher.id),
          }}
          onClose={() => setLinking(null)}
          onDone={() => {
            setLinking(null);
            show(pub.linksSaved, { closeLabel: messages.admin.toastClose, kind: 'success' });
            reload();
          }}
        />
      ) : null}
      <StatusToggleDialog
        target={toggleTarget}
        onClose={() => setToggleTarget(null)}
        onDone={reload}
      />
    </section>
  );
}

// /admin/team/publishers: Roles.Manage (the owner or the developer, like the API). The buttons that change an account
// need Users.Manage as well, because they use the users endpoints.
export function AdminPublisherStaffPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.rolesManage}>
      <PublisherStaffList />
    </RequirePermission>
  );
}
