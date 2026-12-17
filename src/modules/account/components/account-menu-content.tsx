'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';
import type { FeatureKey } from '@/shared/config/features';
import { Icon, type IconName } from '@/shared/ui/icon';
import { FeatureGate } from '@/shared/ui/soon';

import styles from './account-menu.module.css';

type MenuItem = {
  feature?: FeatureKey;
  href: string;
  icon: IconName;
  isExact?: boolean;
  label: string;
};

const text = messages.account;

const items: MenuItem[] = [
  { href: routes.account, icon: 'dash', isExact: true, label: text.title },
  { href: routes.accountOrders, icon: 'package', label: text.orders },
  { href: routes.accountAddresses, icon: 'pin', label: text.addresses },
  { feature: 'my-books', href: routes.accountMyBooks, icon: 'book-open', label: text.myBooks },
  { feature: 'wishlist-heart', href: routes.accountWishlist, icon: 'heart', label: text.wishlist },
];

// An item whose feature is not live leaves the menu (FeatureGate), so nothing in it is a dead link.
function MenuLink({
  item,
  onNavigate,
  pathname,
}: {
  item: MenuItem;
  onNavigate: () => void;
  pathname: string;
}) {
  const isCurrent = item.isExact
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(`${item.href}/`);
  const link = (
    <Link
      aria-current={isCurrent ? 'page' : undefined}
      className={styles.item}
      href={item.href}
      onClick={onNavigate}
    >
      <Icon name={item.icon} size="sm" />
      <span>{item.label}</span>
    </Link>
  );
  if (!item.feature) return <li>{link}</li>;

  return (
    <FeatureGate feature={item.feature} label={messages.site.soon} whenSoon="hide">
      <li>{link}</li>
    </FeatureGate>
  );
}

// The body of the account menu, shared by the desktop dropdown and the phone sheet: who is signed in, the account pages,
// and a quiet sign-out.
export function AccountMenuContent({
  email,
  footer,
  fullName,
  onLogout,
  onNavigate,
}: {
  email: string;
  footer?: ReactNode;
  fullName: string;
  onLogout: () => void;
  onNavigate: () => void;
}) {
  const pathname = usePathname() ?? '';

  return (
    <div className={styles.content}>
      <div className={styles.who}>
        <span aria-hidden="true" className={styles.whoAvatar}>
          {fullName.trim().charAt(0)}
        </span>
        <div className={styles.whoText}>
          <b>{fullName}</b>
          <small dir="ltr">{email}</small>
        </div>
      </div>
      <nav aria-label={text.navigation}>
        <ul className={styles.list}>
          {items.map((item) => (
            <MenuLink item={item} key={item.href} onNavigate={onNavigate} pathname={pathname} />
          ))}
        </ul>
      </nav>
      <hr className={styles.divider} />
      <button className={`${styles.item} ${styles.logout}`} onClick={onLogout} type="button">
        <Icon name="logout" size="sm" />
        <span>{text.logout}</span>
      </button>
      {footer}
    </div>
  );
}
