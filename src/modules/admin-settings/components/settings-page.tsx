'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { ConflictDialog } from '@/shared/ui/admin/conflict-dialog';
import { StickySaveBar, UnsavedChangesGuard } from '@/shared/ui/admin/sticky-save-bar';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Skeleton } from '@/shared/ui/skeleton';

import { useSettingsEditor } from '../hooks/use-settings-editor';
import { describeValue, labelOfSetting } from '../lib/describe-value';
import { checkValue, kindOf, SETTING_KEYS } from '../lib/setting-rules';
import { CustomerPreview } from './customer-preview';
import { SettingField } from './setting-field';
import styles from './settings.module.css';
import { SettingsSubNav } from './settings-sub-nav';

const copy = messages.admin.settings;
const tableCopy = messages.admin.table;
const groupNames: Record<string, string> = copy.groups;
const SKELETON_FIELDS = 4;
const PREVIEW_KEYS: readonly string[] = [SETTING_KEYS.transferNumbers, SETTING_KEYS.contactInfo];

function SettingsBody() {
  const editor = useSettingsEditor();
  // ?tab=Payment opens a tab directly (the «payment methods» line of the menu).
  const requested = useSearchParams()?.get('tab') ?? null;
  const [selected, setSelected] = useState<string | null>(null);
  const active =
    editor.groups.find((group) => group.group === (selected ?? requested)) ?? editor.groups[0];
  const previewItem = active?.items.find((item) => PREVIEW_KEYS.includes(item.key));
  const conflictFields = (editor.conflict?.keys ?? []).map((key) => {
    const server = editor.conflict?.latest
      .flatMap((group) => group.items)
      .find((i) => i.key === key);
    const draft = editor.pendingKeys.includes(key) ? editor.items.find((i) => i.key === key) : null;

    return {
      key,
      label: labelOfSetting(key, key),
      server: describeValue(key, server?.value ?? ''),
      yours: describeValue(key, checkValue(key, draft ? editor.valueOf(draft) : '').value),
    };
  });
  const isUnchanged = (field: { server: string; yours: string }) => field.server === field.yours;
  const shownConflictFields = conflictFields.some((field) => !isUnchanged(field))
    ? conflictFields.filter((field) => !isUnchanged(field))
    : conflictFields;

  if (editor.load.isLoading) {
    return (
      <div
        aria-label={tableCopy.loadingLabel}
        aria-busy="true"
        className={styles.pan}
        role="status"
      >
        {Array.from({ length: SKELETON_FIELDS }, (_, index) => (
          <Skeleton key={index} size="lg" />
        ))}
      </div>
    );
  }

  if (editor.load.error) {
    return (
      <EmptyState
        action={
          <Button onClick={editor.load.reload} variant="outline">
            {tableCopy.retry}
          </Button>
        }
        description={tableCopy.errorDescription}
        icon="x"
        title={tableCopy.errorTitle}
        variant="error"
      />
    );
  }

  if (!active) {
    return <EmptyState description={copy.empty} icon="search" title={copy.empty} />;
  }

  return (
    <>
      <div aria-label={copy.tabsLabel} className={styles.tabs} role="tablist">
        {editor.groups.map((group) => (
          <button
            key={group.group}
            aria-controls="settings-panel"
            aria-selected={group.group === active.group}
            className={styles.tab}
            id={`settings-tab-${group.group}`}
            onClick={() => setSelected(group.group)}
            role="tab"
            type="button"
          >
            {groupNames[group.group] ?? group.group}
          </button>
        ))}
      </div>
      <div
        aria-labelledby={`settings-tab-${active.group}`}
        className={styles.two}
        id="settings-panel"
        role="tabpanel"
      >
        <section className={styles.pan}>
          <h2>{groupNames[active.group] ?? active.group}</h2>
          <div className={styles.fg}>
            {active.items.map((item) => (
              <SettingField
                key={item.key}
                item={item}
                onChange={(value) => editor.change(item, value)}
                value={editor.valueOf(item)}
              />
            ))}
          </div>
          {editor.pendingKeys.length > 0 ? (
            <p aria-live="polite" className={styles.pending}>
              {copy.pending.replace('{count}', String(editor.pendingKeys.length))}
            </p>
          ) : null}
          {editor.hasInvalid ? (
            <p className={styles.blocked} role="alert">
              {copy.hasErrors}
            </p>
          ) : null}
          {editor.banner ? (
            <p className={styles.blocked} role="alert">
              {editor.banner}
            </p>
          ) : null}
        </section>
        {previewItem && kindOf(previewItem.key) !== 'text' ? (
          <CustomerPreview
            methods={editor.methods}
            settingKey={previewItem.key}
            value={editor.valueOf(previewItem)}
          />
        ) : null}
      </div>
      <StickySaveBar
        isDirty={editor.pendingKeys.length > 0}
        isSaving={editor.isSaving}
        onRevert={editor.discard}
        onSave={() => void editor.save()}
      />
      <UnsavedChangesGuard isDirty={editor.pendingKeys.length > 0} />
      <ConflictDialog
        fields={shownConflictFields}
        onKeepMine={editor.keepMine}
        onLoadServer={editor.loadServerCopy}
        onOpenChange={(open) => {
          if (!open) editor.setConflict(null);
        }}
        open={editor.conflict !== null}
      />
    </>
  );
}

// /admin/settings: Settings.Manage, to read and to save. The tabs are the groups the API returns; the edits of every
// tab are saved together by the bar at the bottom.
export function SettingsPage() {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.settingsManage}>
      <section className={styles.page}>
        <SettingsSubNav />
        <header className={styles.head}>
          <div>
            <h1 className={styles.title}>{copy.title}</h1>
            <p className={styles.subtitle}>{copy.subtitle}</p>
          </div>
        </header>
        <SettingsBody />
      </section>
    </RequirePermission>
  );
}
