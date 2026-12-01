'use client';

import { hasPermission } from '@/modules/admin-shell';
import { useAuth } from '@/modules/auth';
import { ADMIN_FLAGS, ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';

import styles from './dashboard.module.css';
import { DashboardView } from './dashboard-view';
import { ShortcutsPage } from './shortcuts-page';

// /admin: the dashboard needs Dashboard.View AND the Reports.Dashboard flag. An Admin gets only the flags that are on,
// the owner also gets the ones that are off. Anyone else (the default Admin) gets the order shortcuts instead, and the
// dashboard API is never called for them.
export function DashboardPage() {
  const { user } = useAuth();
  const flag = user?.features.find((feature) => feature.key === ADMIN_FLAGS.reportsDashboard);
  const canView = hasPermission(user?.permissions ?? [], ADMIN_PERMISSIONS.dashboardView);

  return (
    <div className={styles.page}>
      {canView && flag?.isEnabled ? (
        <DashboardView />
      ) : (
        <ShortcutsPage isFlagOff={canView && flag?.isEnabled === false} />
      )}
    </div>
  );
}
