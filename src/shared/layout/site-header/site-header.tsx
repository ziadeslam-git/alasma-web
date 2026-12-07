import Link from 'next/link';
import Image from 'next/image';
import type { ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import type { FeatureKey } from '@/shared/config/features';
import { routes, staticPageRoute } from '@/shared/config/routes';
import { MobileNavMenu, MobileQuickTiles } from '@/shared/layout/mobile-nav';
import { HeaderLink } from './header-link';
import { ButtonLink } from '@/shared/ui/button';
import { Icon, type IconName } from '@/shared/ui/icon';
import { FeatureLink } from '@/shared/ui/soon';

import styles from './site-header.module.css';

export type SiteHeaderProps = {
  accountArea?: ReactNode;
  search?: ReactNode;
  cart?: ReactNode;
  // Extra entries at the top of the mobile menu (the account module adds login and register for guests, and the
  // account link for signed-in visitors: a guest has no account to open).
  menuAccount?: ReactNode;
  // Bottom of the mobile menu, separated from the links (the account module adds logout for signed-in visitors).
  menuFooter?: ReactNode;
  // The quick tiles at the top of the mobile menu: the account tile (account module) and the cart count (cart module).
  menuAccountTile?: ReactNode;
  cartBadge?: ReactNode;
};

// A menu entry of the phone sheet: icon, label, chevron (design .mn__list a). The icons are decorative.
function MenuItem({ icon, label }: { icon: IconName; label: string }) {
  return (
    <>
      <Icon name={icon} size="sm" />
      <span>{label}</span>
      <Icon name="chev-l" size="sm" />
    </>
  );
}

function DeferredLink({
  feature,
  href,
  icon,
  label,
}: {
  feature: FeatureKey;
  href: string;
  icon: IconName;
  label: string;
  inline?: boolean;
}) {
  // Header and menu: a soon destination is left out, not shown dimmed (Task 62). The footer keeps its soon entry.
  return (
    <FeatureLink feature={feature} href={href} label={messages.site.soon} whenSoon="hide">
      <MenuItem icon={icon} label={label} />
    </FeatureLink>
  );
}

export function SiteHeader({
  accountArea,
  search,
  cart,
  menuAccount,
  menuFooter,
  menuAccountTile,
  cartBadge,
}: SiteHeaderProps) {
  const text = messages.site;
  const guestLinks = (
    <div className={styles.guestLinks}>
      <ButtonLink href={routes.login} size="sm" variant="ghost">
        {text.header.login}
      </ButtonLink>
      <ButtonLink href={routes.register} size="sm" variant="outline">
        {text.header.register}
      </ButtonLink>
    </div>
  );

  return (
    <header className={styles.header}>
      <a className={styles.skipLink} href="#main-content">
        {text.skipToContent}
      </a>
      <div className={styles.wrap}>
        <Link aria-label={text.brand} className={styles.logo} href={routes.home}>
          <Image
            alt={text.brand}
            height={136}
            priority
            src="/logo-alasma.svg"
            unoptimized
            width={168}
          />
        </Link>
        {search ? (
          <div className={styles.searchSlot}>{search}</div>
        ) : (
          <form action={routes.books} className={styles.search} method="get" role="search">
            <Icon name="search" />
            <input
              aria-label={text.search.label}
              name="q"
              placeholder={text.search.placeholder}
              type="search"
            />
          </form>
        )}
        <nav aria-label={text.header.home} className={styles.links}>
          <HeaderLink href={routes.home} isExact label={text.header.home} />
          <HeaderLink href={routes.books} label={text.header.store} />
          <HeaderLink feature="catalog-library" href={routes.library} label={text.header.library} />
          <HeaderLink
            feature="home-most-popular"
            href={routes.bestsellers}
            label={text.header.bestSellers}
          />
          <HeaderLink feature="offers-bundles" href={routes.offers} label={text.header.offers} />
          <HeaderLink feature="catalog-authors" href={routes.authors} label={text.header.authors} />
          <HeaderLink feature="home-events" href={routes.events} label={text.header.events} />
          <HeaderLink
            feature="publish-packages"
            href={routes.publish}
            label={text.header.publishPackages}
          />
          <HeaderLink
            feature="catalog-categories-index"
            href={routes.categories}
            label={text.header.categories}
          />
        </nav>
        <div className={styles.actions}>
          <FeatureLink
            feature="wishlist-heart"
            href={routes.accountWishlist}
            label={text.soon}
            whenSoon="hide"
          >
            <span aria-label={text.header.wishlist} className={styles.iconLink}>
              <Icon name="heart" />
            </span>
          </FeatureLink>
          {cart ?? (
            <FeatureLink feature="cart-page" label={text.soon} href={routes.cart}>
              <span aria-label={text.header.cart} className={styles.iconLink}>
                <Icon name="bag" />
              </span>
            </FeatureLink>
          )}
          {accountArea ?? guestLinks}
        </div>
        <MobileNavMenu
          closeLabel={text.header.closeMenu}
          footer={menuFooter}
          label={text.header.menu}
          title={text.header.menu}
        >
          <MobileQuickTiles accountTile={menuAccountTile} cartBadge={cartBadge} />
          <nav aria-label={text.header.menu} className={styles.menuLinks}>
            {menuAccount}
            <Link href={routes.home}>
              <MenuItem icon="lib" label={text.header.home} />
            </Link>
            <Link href={routes.books}>
              <MenuItem icon="book" label={text.header.store} />
            </Link>
            <DeferredLink
              feature="catalog-library"
              href={routes.library}
              icon="book-open"
              inline
              label={text.header.library}
            />
            <DeferredLink
              feature="home-most-popular"
              href={routes.bestsellers}
              icon="sparkle"
              inline
              label={text.header.bestSellers}
            />
            <DeferredLink
              feature="offers-bundles"
              href={routes.offers}
              icon="tag"
              inline
              label={text.header.offers}
            />
            <DeferredLink
              feature="catalog-authors"
              href={routes.authors}
              icon="users"
              inline
              label={text.header.authors}
            />
            <DeferredLink
              feature="home-events"
              href={routes.events}
              icon="calendar"
              inline
              label={text.header.events}
            />
            <DeferredLink
              feature="catalog-categories-index"
              href={routes.categories}
              icon="grid"
              inline
              label={text.header.categories}
            />
            <DeferredLink
              feature="publish-packages"
              href={routes.publish}
              icon="package"
              inline
              label={text.header.publishPackages}
            />
            <DeferredLink
              feature="static-pages"
              href={staticPageRoute('about')}
              icon="book-open"
              inline
              label={text.footer.about}
            />
            <DeferredLink
              feature="static-pages"
              href={staticPageRoute('shipping-policy')}
              icon="shield"
              inline
              label={text.footer.shipping}
            />
            <DeferredLink
              feature="static-pages"
              href={staticPageRoute('contact')}
              icon="mail"
              inline
              label={text.footer.contact}
            />
          </nav>
        </MobileNavMenu>
      </div>
    </header>
  );
}
