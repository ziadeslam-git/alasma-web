'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import messages from '@/i18n/messages/ar.json';
import { useAuth } from '@/modules/auth';
import { routes } from '@/shared/config/routes';
import type { IconName } from '@/shared/icons/icon-registry';
import { Icon } from '@/shared/ui/icon';

import styles from './menu-page.module.css';
import { buildSheetEntries, type SheetLine } from './sheet-groups';
import { useAdminNav } from './use-admin-nav';

const shell = messages.admin.shell;
const nav = messages.admin.nav;
const ACCOUNT_HEADING_ID = 'admin-menu-account';

function RowContent({ icon, label }: { icon: IconName; label: string }) {
  return (
    <>
      <span className={styles.ico}>
        <Icon name={icon} size="sm" />
      </span>
      {label}
    </>
  );
}

function Chevron() {
  return (
    <span className={styles.chevron}>
      <Icon name="chev-l" size="sm" />
    </span>
  );
}

function Row({ icon, line }: { icon: IconName; line: SheetLine }) {
  if (line.href === null) {
    return (
      <span aria-disabled="true" className={styles.row} data-soon title={nav.soon}>
        <RowContent icon={icon} label={line.label} />
        <span className={styles.badge}>{nav.soon}</span>
        <Chevron />
      </span>
    );
  }

  return (
    <Link className={styles.row} href={line.href}>
      <RowContent icon={icon} label={line.label} />
      <Chevron />
    </Link>
  );
}

// The full menu page of the design (AdmMore.dc.html). It lists the same lines as the phone sheet (buildSheetEntries),
// so permissions and "soon" rows can never differ between the two.
export function AdminMenuPage() {
  const { user, logout } = useAuth();
  const entries = useAdminNav();
  const pathname = usePathname() ?? '';
  const groups = buildSheetEntries(entries, pathname, user?.permissions ?? []);

  return (
    <>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{shell.menuPageTitle}</h1>
          <p className={styles.subtitle}>{shell.menuPageSubtitle}</p>
        </div>
        {/* the frame's empty actions block: on a phone it takes its own line and adds the header gap */}
        <div className={styles.actions} />
      </div>
      {groups.map((group) => (
        <section aria-labelledby={`admin-menu-${group.id}`} key={group.id}>
          <h2 className={styles.groupTitle} id={`admin-menu-${group.id}`}>
            {group.label}
          </h2>
          <div className={styles.panel}>
            {group.lines.map((line) => (
              <Row icon={group.icon} key={line.key} line={line} />
            ))}
          </div>
        </section>
      ))}
      <section aria-labelledby={ACCOUNT_HEADING_ID}>
        <h2 className={styles.groupTitle} id={ACCOUNT_HEADING_ID}>
          {shell.menuPageAccount}
        </h2>
        <div className={styles.panel}>
          <Link className={styles.row} href={routes.home}>
            <RowContent icon="globe" label={shell.viewStore} />
            <Chevron />
          </Link>
          <button className={styles.row} onClick={() => void logout()} type="button">
            <RowContent icon="logout" label={shell.logout} />
            <Chevron />
          </button>
        </div>
      </section>
    </>
  );
}
