'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { ForbiddenState } from '@/modules/admin-shell';
import { useAuth } from '@/modules/auth';
import { ROLES } from '@/shared/config/admin-permissions';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { formatNumber } from '@/shared/lib/format';
import { ConfirmDialog } from '@/shared/ui/admin/confirm-dialog';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Icon } from '@/shared/ui/icon';
import { Skeleton } from '@/shared/ui/skeleton';
import { useToast } from '@/shared/ui/toast';

import { setDevFlag, setDevModuleFlags, type DevFlag } from '../api/dev-flags-api';
import { useDevFlags } from '../hooks/use-dev-flags';
import styles from './dev.module.css';
import { DevSubNav } from './dev-sub-nav';

const copy = messages.admin.devPage;
const SKELETON_ROWS = 4;
// The kinds that become a message on the page. Network, timeout and server errors are thrown back so the dialog stays
// open and the click can be repeated.
const MESSAGE_KINDS: ReadonlySet<string> = new Set([
  'business',
  'conflict',
  'forbidden',
  'not_found',
  'rate_limited',
  'validation',
]);

type Change = { flag: DevFlag; next: boolean };

const fill = (template: string, values: Record<string, string>) =>
  Object.entries(values).reduce((text, [key, value]) => text.replace(`{${key}}`, value), template);

// Flags grouped by their module, in the order the API sent them (the API owns both the module and the order).
function groupByModule(flags: readonly DevFlag[]): { module: string; flags: DevFlag[] }[] {
  const groups = new Map<string, DevFlag[]>();

  for (const flag of flags) {
    groups.set(flag.module, [...(groups.get(flag.module) ?? []), flag]);
  }

  return [...groups].map(([module, items]) => ({ flags: items, module }));
}

function matches(flag: DevFlag, query: string): boolean {
  if (query === '') return true;

  return [flag.displayNameAr, flag.key, flag.description].some((text) =>
    text.toLowerCase().includes(query),
  );
}

function DevBody() {
  const { setUser, user } = useAuth();
  const { show } = useToast();
  const [reloadKey, setReloadKey] = useState(0);
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [change, setChange] = useState<Change | null>(null);
  // null = the default (only the first group open); otherwise exactly these modules are open.
  const [opened, setOpened] = useState<ReadonlySet<string> | null>(null);
  const flags = useDevFlags(reloadKey);
  const search = query.trim().toLowerCase();

  // «تفعيل الكل / تعطيل الكل» of one module: one call, answered with the flags it changed.
  async function setModule(module: string, enabled: boolean) {
    try {
      const saved = await setDevModuleFlags(module, enabled);

      if (user) {
        setUser({
          ...user,
          features: user.features.map((feature) => {
            const match = saved.find((flag) => flag.key === feature.key);

            return match ? { ...feature, isEnabled: match.isEnabled } : feature;
          }),
        });
      }
      setNotice(null);
      show(fill(enabled ? copy.moduleEnabled : copy.moduleDisabled, { module }), {
        closeLabel: messages.admin.toastClose,
        kind: 'success',
      });
    } catch (cause) {
      const mapped = mapApiError(cause);

      setNotice(getAdminErrorMessage(mapped.messageKey));
    }

    setReloadKey((count) => count + 1);
  }

  async function confirmChange() {
    if (!change) return;

    try {
      const saved = await setDevFlag(change.flag.key, change.next);

      // The menu reads GET /me features: keep the signed-in user in step with what the server just saved.
      if (user) {
        setUser({
          ...user,
          features: user.features.map((feature) =>
            feature.key === saved.key ? { ...feature, isEnabled: saved.isEnabled } : feature,
          ),
        });
      }
      setNotice(null);
      show(fill(change.next ? copy.enabled : copy.disabled, { name: saved.displayNameAr }), {
        closeLabel: messages.admin.toastClose,
        kind: 'success',
      });
    } catch (cause) {
      const mapped = mapApiError(cause);

      if (!MESSAGE_KINDS.has(mapped.kind)) throw cause;

      setNotice(getAdminErrorMessage(mapped.messageKey));
    }

    setReloadKey((count) => count + 1);
  }

  if (flags.error?.kind === 'forbidden') {
    return <ForbiddenState />;
  }

  if (flags.isLoading) {
    return (
      <section className={styles.page}>
        <div aria-busy="true" aria-label={copy.loadingLabel} role="status">
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <Skeleton key={index} size="lg" />
          ))}
        </div>
      </section>
    );
  }

  if (flags.error || !flags.data) {
    return (
      <section className={styles.page}>
        <EmptyState
          action={
            <Button onClick={flags.retry} variant="outline">
              {messages.admin.table.retry}
            </Button>
          }
          description={getAdminErrorMessage(flags.error?.messageKey ?? '')}
          icon="x"
          title={copy.loadFailed}
          variant="error"
        />
      </section>
    );
  }

  const groups = groupByModule(flags.data)
    .map((group) => ({ ...group, shown: group.flags.filter((flag) => matches(flag, search)) }))
    .filter((group) => group.shown.length > 0);
  const modules = groupByModule(flags.data).map((group) => group.module);
  const isOpen = (module: string, index: number) =>
    search !== '' || (opened === null ? index === 0 : opened.has(module));

  return (
    <section className={styles.page}>
      <DevSubNav />
      <header className={styles.head}>
        <h1 className={styles.title}>{copy.title}</h1>
        <p className={styles.subtitle}>{copy.subtitle}</p>
      </header>
      <div className={styles.info}>
        <Icon name="shield" size="sm" />
        <span>{copy.info}</span>
      </div>
      {notice ? (
        <div className={styles.notice} role="alert">
          <Icon name="x" size="sm" />
          <span>{notice}</span>
        </div>
      ) : null}
      <div className={styles.bar}>
        <label className={styles.search}>
          <span className={styles.srOnly}>{copy.search}</span>
          <Icon className={styles.searchIcon} name="search" size="sm" />
          <input
            className={styles.searchInput}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.search}
            type="search"
            value={query}
          />
        </label>
        <div className={styles.bulk}>
          <Button onClick={() => setOpened(new Set(modules))} variant="soft">
            {copy.openAll}
          </Button>
          <Button onClick={() => setOpened(new Set())} variant="soft">
            {copy.closeAll}
          </Button>
        </div>
      </div>
      {groups.length === 0 ? <p className={styles.empty}>{copy.noMatch}</p> : null}
      {groups.map((group, index) => (
        <details
          key={group.module}
          className={styles.group}
          onToggle={(event) => {
            if (search !== '') return;

            const isNowOpen = event.currentTarget.open;
            const current = opened ?? new Set(modules.slice(0, 1));

            if (isNowOpen === current.has(group.module)) return;

            const next = new Set(current);

            if (isNowOpen) next.add(group.module);
            else next.delete(group.module);
            setOpened(next);
          }}
          open={isOpen(group.module, index)}
        >
          <summary>
            <span className={styles.groupIcon}>
              <Icon name="grid" size="sm" />
            </span>
            <span>
              <b className={styles.groupName} dir="ltr">
                {group.module}
              </b>
              <small className={styles.groupCount}>
                {fill(copy.groupCount, { count: formatNumber(group.flags.length) })}
              </small>
            </span>
            <Icon className={styles.chevron} name="chev-d" size="sm" />
          </summary>
          <div className={styles.groupBody}>
            <div className={styles.groupTools}>
              <Button size="sm" variant="soft" onClick={() => void setModule(group.module, true)}>
                {copy.enableAll}
              </Button>
              <Button size="sm" variant="soft" onClick={() => void setModule(group.module, false)}>
                {copy.disableAll}
              </Button>
            </div>
            <ul aria-label={group.module} className={styles.list} role="list">
              {group.shown.map((flag) => (
                <li
                  key={flag.key}
                  className={flag.isEnabled ? styles.row : `${styles.row} ${styles.off}`}
                >
                  <div>
                    <b className={styles.rowName}>{flag.displayNameAr}</b>
                    <span className={styles.rowKey} dir="ltr">
                      {flag.key}
                    </span>
                    <span className={styles.rowDesc}>{flag.description}</span>
                  </div>
                  <div className={styles.rowSide}>
                    <span
                      className={`${styles.chip} ${flag.visibleToOwner ? styles.chipOwner : styles.chipHidden}`}
                    >
                      {flag.visibleToOwner ? copy.ownerOn : copy.ownerOff}
                    </span>
                    <span className={styles.sw}>
                      <input
                        aria-label={fill(copy.toggleLabel, { name: flag.displayNameAr })}
                        checked={flag.isEnabled}
                        onChange={(event) => setChange({ flag, next: event.target.checked })}
                        role="switch"
                        type="checkbox"
                      />
                      <i aria-hidden="true" />
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </details>
      ))}
      <ConfirmDialog
        confirmLabel={change?.next ? copy.dialog.enable : copy.dialog.disable}
        description={fill(change?.next ? copy.dialog.enableText : copy.dialog.disableText, {
          name: change?.flag.displayNameAr ?? '',
        })}
        onConfirm={confirmChange}
        onOpenChange={(open) => {
          if (!open) setChange(null);
        }}
        open={change !== null}
        title={fill(change?.next ? copy.dialog.enableTitle : copy.dialog.disableTitle, {
          name: change?.flag.displayNameAr ?? '',
        })}
        tone={change?.next ? 'normal' : 'danger'}
      />
    </section>
  );
}

// /admin/dev. The Developer role only (ADR-22): the API answers 403 to anyone else, and the page then shows the plain
// 403 screen, which never says that this section exists. Nothing is requested before the role is known.
export function AdminDevPage() {
  const { user } = useAuth();
  const isDeveloper = user?.roles.includes(ROLES.developer) ?? false;

  return isDeveloper ? <DevBody /> : <ForbiddenState />;
}
