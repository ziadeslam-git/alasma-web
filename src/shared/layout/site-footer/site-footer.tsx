import Link from 'next/link';
import Image from 'next/image';
import type { ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { routes, staticPageRoute } from '@/shared/config/routes';
import { FeatureGate, FeatureLink } from '@/shared/ui/soon';

import styles from './site-footer.module.css';

export type SiteFooterProps = {
  contactDetails?: ReactNode;
  socialLinks?: ReactNode;
  /** The newsletter form (a module component the layout passes in: shared cannot import modules). */
  newsletter?: ReactNode;
};

// The four entries of the frame's column, then the categories index (it left the top bar). The catalog's default sort
// is "newest", so the new-arrivals entry opens the store itself.
const exploreLinks = [
  [messages.site.header.bestSellers, routes.bestsellers, 'home-most-popular'],
  [messages.site.footer.newArrivals, routes.books, undefined],
  [messages.site.header.offers, routes.offers, 'offers-bundles'],
  [messages.site.header.publishPackages, routes.publish, 'publish-packages'],
  [messages.site.header.categories, routes.categories, 'catalog-categories-index'],
] as const;

const helpLinks = [
  [messages.site.footer.helpCenter, staticPageRoute('faq')],
  [messages.site.footer.shipping, staticPageRoute('shipping-policy')],
  [messages.site.footer.payment, staticPageRoute('payment-methods')],
  [messages.site.footer.contact, staticPageRoute('contact')],
] as const;

// Pages the frame's two columns do not list: small links on the bottom line.
const bottomLinks = [
  [messages.site.footer.about, staticPageRoute('about')],
  [messages.site.footer.privacy, staticPageRoute('privacy-policy')],
  [messages.site.footer.terms, staticPageRoute('terms')],
  [messages.site.footer.returns, staticPageRoute('return-policy')],
] as const;

export function SiteFooter({ newsletter: newsletterForm }: SiteFooterProps) {
  const text = messages.site;
  const newsletter = messages.home.campaigns;

  return (
    <footer className={styles.footer}>
      <div className={styles.wrap}>
        <div className={styles.grid}>
          <section className={styles.brand}>
            <Link aria-label={text.brand} className={styles.logo} href={routes.home}>
              <Image alt={text.brand} height={52} src="/logo-alasma.svg" unoptimized width={64} />
            </Link>
            <p>{text.footer.description}</p>
          </section>
          <section>
            <h2>{text.footer.explore}</h2>
            <nav aria-label={text.footer.explore} className={styles.links}>
              {exploreLinks.map(([label, href, feature]) =>
                feature ? (
                  <FeatureLink feature={feature} href={href} key={label} label={text.soon}>
                    {label}
                  </FeatureLink>
                ) : (
                  <Link href={href} key={label}>
                    {label}
                  </Link>
                ),
              )}
            </nav>
          </section>
          <section>
            <h2>{text.footer.help}</h2>
            <nav aria-label={text.footer.help} className={styles.links}>
              {helpLinks.map(([label, href]) => (
                <FeatureLink feature="static-pages" href={href} key={label} label={text.soon}>
                  {label}
                </FeatureLink>
              ))}
            </nav>
          </section>
          <section className={styles.signup}>
            <h2>{newsletter.newsletterTitle}</h2>
            <p className={styles.newsletterText}>{newsletter.newsletterDescription}</p>
            {/* Live: the form comes from the layout. Soon: dimmed and inert, no request. */}
            <FeatureGate feature="home-newsletter" label={text.soon}>
              {newsletterForm ?? (
                <div className={styles.newsletter}>
                  <span className={styles.newsletterField}>{newsletter.newsletterPlaceholder}</span>
                  <span className={styles.newsletterButton}>{newsletter.newsletterSubmit}</span>
                </div>
              )}
            </FeatureGate>
          </section>
        </div>
        <div className={styles.bottom}>
          <span>{text.footer.copyright}</span>
          <nav aria-label={text.footer.legal} className={styles.legal}>
            {bottomLinks.map(([label, href]) => (
              <FeatureLink feature="static-pages" href={href} key={label} label={text.soon}>
                {label}
              </FeatureLink>
            ))}
          </nav>
          <span>{text.footer.paymentMethodsLine}</span>
        </div>
      </div>
    </footer>
  );
}
