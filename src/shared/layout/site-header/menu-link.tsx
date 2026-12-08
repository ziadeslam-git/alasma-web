'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import messages from '@/i18n/messages/ar.json';
import type { FeatureKey } from '@/shared/config/features';
import { Icon, type IconName } from '@/shared/ui/icon';
import { FeatureLink } from '@/shared/ui/soon';

// A row of the phone menu (design .mn__list a): icon, label, chevron. The current page gets aria-current, which the
// sheet styles as the light pill. A row whose feature is still soon is left out (Task 62).
export function MenuLink({
  feature,
  href,
  icon,
  label,
  isExact = false,
}: {
  feature?: FeatureKey;
  href: string;
  icon: IconName;
  label: string;
  isExact?: boolean;
}) {
  const pathname = usePathname() ?? '';
  const isCurrent = isExact
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
  const current = isCurrent ? 'page' : undefined;
  const content = (
    <>
      <Icon name={icon} size="sm" />
      <span>{label}</span>
      <Icon name="chev-l" size="sm" />
    </>
  );
  if (!feature) {
    return (
      <Link aria-current={current} href={href}>
        {content}
      </Link>
    );
  }
  return (
    <FeatureLink
      current={current}
      feature={feature}
      href={href}
      label={messages.site.soon}
      whenSoon="hide"
    >
      {content}
    </FeatureLink>
  );
}
