import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { routes } from '@/shared/config/routes';

import styles from './pricing.module.css';

const copy = messages.admin.pricing;

export type PricingNavKey = 'coupons' | 'discounts';

// design/AdmDiscounts.dc.html and AdmCoupons.dc.html .sub-t: الخصومات / الكوبونات (the third pill, "الـ Bundles", has
// its own wave and is not drawn here).
const ITEMS: readonly { href: string; key: PricingNavKey }[] = [
  { href: `${routes.admin}/discounts`, key: 'discounts' },
  { href: `${routes.admin}/coupons`, key: 'coupons' },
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
