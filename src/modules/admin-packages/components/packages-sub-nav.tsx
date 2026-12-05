'use client';

import messages from '@/i18n/messages/ar.json';

import styles from './packages.module.css';

const copy = messages.admin.packagesPage;

export const PACKAGE_VIEWS = ['packages', 'sections', 'types'] as const;
export type PackageView = (typeof PACKAGE_VIEWS)[number];

const LABELS: Record<PackageView, string> = {
  packages: copy.subNav.packages,
  sections: copy.views.sections,
  types: copy.views.types,
};

// design/AdmPackages.dc.html .sub-t: the packages and the publishing requests. The sections and the manuscript types are
// two more pills of the same row (one control, no second tab row). The requests screen is not built yet, so that pill is
// inert with the soon hint, never a link to a page that does not exist.
export function PackagesSubNav({
  onSelect,
  view,
}: {
  onSelect: (view: PackageView) => void;
  view: PackageView;
}) {
  return (
    <nav aria-label={copy.subNavLabel} className={styles.subNav}>
      {PACKAGE_VIEWS.map((key) => (
        <button
          key={key}
          aria-current={key === view ? 'page' : undefined}
          className={`${styles.subLink} ${styles.subButton}`}
          type="button"
          onClick={() => onSelect(key)}
        >
          {LABELS[key]}
        </button>
      ))}
      <span
        aria-disabled="true"
        className={`${styles.subLink} ${styles.subSoon}`}
        title={copy.soon}
      >
        {copy.subNav.requests}
        <span className={styles.srOnly}>{` (${copy.soon})`}</span>
      </span>
    </nav>
  );
}
