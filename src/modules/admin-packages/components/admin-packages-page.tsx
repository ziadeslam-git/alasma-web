'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { Icon } from '@/shared/ui/icon';

import { useQueryParam } from '../hooks/use-query-param';
import styles from './packages.module.css';
import { PACKAGE_VIEWS, PackagesSubNav, type PackageView } from './packages-sub-nav';
import { PackagesView } from './packages-view';
import { SectionsView } from './sections-view';
import { TypesView } from './types-view';

const copy = messages.admin.packagesPage;
const NEW_LABEL: Record<PackageView, string> = {
  packages: copy.newPackage,
  sections: copy.newSection,
  types: copy.newType,
};

function isView(value: string | null): value is PackageView {
  return PACKAGE_VIEWS.some((view) => view === value);
}

function PackagesPage() {
  const [viewParam, setViewParam] = useQueryParam('view');
  const view: PackageView = isView(viewParam) ? viewParam : 'packages';
  const [newRequest, setNewRequest] = useState(0);

  return (
    <section className={styles.page}>
      <PackagesSubNav
        view={view}
        onSelect={(key) => setViewParam(key === 'packages' ? null : key)}
      />
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
        <div className={styles.actionsRow}>
          <button
            className={styles.primaryButton}
            type="button"
            onClick={() => setNewRequest((count) => count + 1)}
          >
            <Icon name="plus" size="sm" />
            {NEW_LABEL[view]}
          </button>
        </div>
      </header>
      {view === 'packages' ? <PackagesView newRequest={newRequest} /> : null}
      {view === 'sections' ? <SectionsView newRequest={newRequest} /> : null}
      {view === 'types' ? <TypesView newRequest={newRequest} /> : null}
    </section>
  );
}

// /admin/packages: Packages.Manage (the route hides itself when the Publishing.Packages flag is off).
export function AdminPackagesPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.packagesManage}>
      <PackagesPage />
    </RequirePermission>
  );
}
