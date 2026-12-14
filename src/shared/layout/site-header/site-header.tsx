import Link from 'next/link';
import Image from 'next/image';
import type { ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { routes, homeQuoteRoute, staticPageRoute } from '@/shared/config/routes';
import { MobileNavMenu, MobileQuickTiles } from '@/shared/layout/mobile-nav';
import { Icon } from '@/shared/ui/icon';
import { FeatureGate, FeatureLink } from '@/shared/ui/soon';

import { HeaderLink } from './header-link';
import { MenuLink } from './menu-link';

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
  // A guest sees the frame's round avatar, which leads to login (registration is offered there). The account module
  // renders the same markup; this fallback exists because shared cannot import modules.
  const guestAvatar = (
    <Link aria-label={text.header.login} className={styles.guestLink} href={routes.login}>
      <span className={styles.avatar}>
        <Icon name="user" size="sm" />
      </span>
    </Link>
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
          <HeaderLink feature="home-quotes" href={homeQuoteRoute} label={text.header.quote} />
          <HeaderLink
            feature="publish-packages"
            href={routes.publish}
            label={text.header.publishPackages}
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
          {accountArea ?? guestAvatar}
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
            <MenuLink href={routes.home} icon="lib" isExact label={text.header.home} />
            <MenuLink href={routes.books} icon="book" label={text.header.store} />
            <MenuLink
              feature="catalog-library"
              href={routes.library}
              icon="book-open"
              label={text.header.library}
            />
            <MenuLink
              feature="home-most-popular"
              href={routes.bestsellers}
              icon="sparkle"
              label={text.header.bestSellers}
            />
            <MenuLink
              feature="offers-bundles"
              href={routes.offers}
              icon="tag"
              label={text.header.offers}
            />
            <MenuLink
              feature="catalog-authors"
              href={routes.authors}
              icon="users"
              label={text.header.authors}
            />
            <MenuLink
              feature="home-events"
              href={routes.events}
              icon="calendar"
              label={text.header.events}
            />
            <MenuLink
              feature="home-quotes"
              href={homeQuoteRoute}
              icon="book-open"
              label={text.header.quote}
            />
            <MenuLink
              feature="publish-packages"
              href={routes.publish}
              icon="package"
              label={text.header.publishPackages}
            />
            <MenuLink
              feature="catalog-categories-index"
              href={routes.categories}
              icon="grid"
              label={text.header.categories}
            />
            <FeatureGate badge="inline" feature="where-to-find" label={text.soon}>
              <span className={styles.menuSoon}>
                <Icon name="pin" size="sm" />
                <span>{text.header.whereToFind}</span>
              </span>
            </FeatureGate>
            <MenuLink
              feature="static-pages"
              href={staticPageRoute('about')}
              icon="book-open"
              label={text.footer.about}
            />
            <MenuLink
              feature="static-pages"
              href={staticPageRoute('shipping-policy')}
              icon="shield"
              label={text.footer.shippingPolicies}
            />
          </nav>
        </MobileNavMenu>
      </div>
    </header>
  );
}
