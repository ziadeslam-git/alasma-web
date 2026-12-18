'use client';

import { useState, type ReactNode } from 'react';

import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { DataTable } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';
import { useToast } from '@/shared/ui/toast';

import { saveAdminHomeSections, type AdminHomeSection } from '../api/home-sections-api';
import { useHomeSections } from '../hooks/use-home-sections';
import { moveSection, moveSectionTo, toggleSection } from '../lib/home-section-moves';
import { buildSectionColumns } from './home-sections-columns';
import styles from './home-sections.module.css';

const copy = messages.admin.homeSectionsPage;

function SectionsList({ subNav }: { subNav: ReactNode }) {
  const { data, error, isLoading, reload } = useHomeSections();
  const { show } = useToast();
  const [isSaving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [dragKey, setDragKey] = useState<string | null>(null);
  const keys = (data ?? []).map((section) => section.key);

  // The contract takes every section in one call, so each change sends the whole new list.
  async function apply(next: AdminHomeSection[]) {
    setSaving(true);
    setSaveError(null);

    try {
      await saveAdminHomeSections(next.map(({ isVisible, key }) => ({ isVisible, key })));
      show(copy.saved, { closeLabel: messages.admin.toastClose, kind: 'success' });
      reload();
    } catch (cause) {
      setSaveError(getAdminErrorMessage(mapApiError(cause).messageKey));
    } finally {
      setSaving(false);
    }
  }

  const list = data ?? [];

  function dropOn(target: AdminHomeSection) {
    const dragged = dragKey;

    setDragKey(null);
    if (dragged !== null) void apply(moveSectionTo(list, dragged, target.key));
  }

  const columns = buildSectionColumns(
    {
      isBusy: isSaving,
      onDragStart: (section) => setDragKey(section.key),
      onDropOn: dropOn,
      onMove: (section, step) => void apply(moveSection(list, section.key, step)),
      onToggle: (section) => void apply(toggleSection(list, section.key)),
    },
    keys,
  );

  return (
    <section className={styles.page}>
      {subNav}
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
        <div className={styles.actionsRow}>
          <Link className={styles.addButton} href={routes.home}>
            <Icon name="eye" size="sm" />
            {copy.preview}
          </Link>
        </div>
      </header>
      <div className={styles.panel}>
        <p className={styles.note}>{copy.note}</p>
        {saveError ? (
          <p className={styles.error} role="alert">
            {saveError}
          </p>
        ) : null}
        <DataTable
          columns={columns}
          getRowKey={(section) => section.key}
          isError={error !== null}
          isLoading={isLoading}
          onRetry={reload}
          rows={list}
          skeletonRows={4}
        />
      </div>
    </section>
  );
}

// /admin/home-sections: Content.Manage. `subNav` is the content sub-navigation, passed in by the route.
export function AdminHomeSectionsPage({ subNav }: { subNav: ReactNode }) {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.contentManage}>
      <SectionsList subNav={subNav} />
    </RequirePermission>
  );
}
