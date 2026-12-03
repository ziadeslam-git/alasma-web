import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';

import styles from './pricing.module.css';

const copy = messages.admin.pricing;

export type PricingNavKey = 'bundles' | 'coupons' | 'discounts';

// design/AdmDiscounts.dc.html, AdmCoupons.dc.html and AdmBundles.dc.html .sub-t: الخصومات / الكوبونات / الـ Bundles.
const ITEMS: readonly { href: string; key: PricingNavKey }[] = [
  { href: `${routes.admin}/discounts`, key: 'discounts' },
  { href: `${routes.admin}/coupons`, key: 'coupons' },
  { href: `${routes.admin}/bundles`, key: 'bundles' },
];

export function PricingSubNav({ current }: { current: PricingNavKey }) {
  return (
    <nav aria-label={copy.subNavLabel} className={styles.subNav}>
      {ITEMS.map(({ href, key }) => (
        <Link
          key={key}
          aria-current={key === current ? 'page' : undefined}
          className={styles.subLink}
          href={href}
        >
          {copy.subNav[key]}
        </Link>
      ))}
    </nav>
  );
}
