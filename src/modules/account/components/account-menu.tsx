'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { useAuth } from '@/modules/auth';
import { hasStaffRole } from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';
import { useMediaQuery } from '@/shared/hooks/use-media-query';
import { Drawer } from '@/shared/ui/drawer';
import { Icon } from '@/shared/ui/icon';
import { useResolvedFeatureState } from '@/shared/config/feature-flags';

import { AccountMenuContent } from './account-menu-content';
import menuStyles from './account-menu.module.css';
import styles from './account.module.css';

export function AccountMenu() {
  const { status, user, logout } = useAuth();
  const [isOpen, setOpen] = useState(false);
  const isPhone = useMediaQuery('(width <= 1000px)');
  const anchorRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  // The desktop card is not modal: it closes on Escape (focus goes back to the avatar) and on a press outside it.
  useEffect(() => {
    if (!isOpen || isPhone) return undefined;
    const onPointerDown = (event: PointerEvent) => {
      if (!anchorRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, isPhone]);
  const text = messages.account;
  // The bell has no API yet: it is only dimmed, with the soon label in its tooltip and accessible name.
  const bellState = useResolvedFeatureState('notifications-center');

  if (status !== 'authenticated' || !user) {
    return (
      <Link
        aria-label={messages.site.header.login}
        className={styles.accountButton}
        href={routes.login}
      >
        <span className={styles.avatar}>
          <Icon name="user" size="sm" />
        </span>
      </Link>
    );
  }

  const content = (
    <AccountMenuContent
      email={user.email}
      fullName={user.fullName}
      onLogout={() => {
        setOpen(false);
        void logout();
      }}
      onNavigate={() => setOpen(false)}
    />
  );

  return (
    <>
      {hasStaffRole(user.roles) ? (
        <Link
          aria-label={text.dashboard}
          className={styles.adminLink}
          href={routes.admin}
          title={text.dashboard}
        >
          <Icon name="grid" />
        </Link>
      ) : null}
      {bellState === 'hidden' ? null : (
        <span
          aria-label={`${text.notifications} (${messages.site.soon})`}
          className={styles.bell}
          role="img"
          title={messages.site.soon}
        >
          <Icon name="bell" />
        </span>
      )}
      <div className={styles.anchor} ref={anchorRef}>
        <button
          aria-expanded={isOpen}
          aria-haspopup="true"
          aria-label={user.fullName}
          className={styles.accountButton}
          onClick={() => setOpen((current) => !current)}
          ref={triggerRef}
          type="button"
        >
          <span aria-hidden="true" className={styles.avatar}>
            {user.fullName.trim().charAt(0)}
          </span>
        </button>
        {isOpen && !isPhone ? <div className={menuStyles.popover}>{content}</div> : null}
      </div>
      {isPhone ? (
        <Drawer
          closeLabel={messages.site.header.closeMenu}
          onOpenChange={setOpen}
          open={isOpen}
          title={text.navigation}
          variant="sheet"
        >
          {content}
        </Drawer>
      ) : null}
    </>
  );
}
