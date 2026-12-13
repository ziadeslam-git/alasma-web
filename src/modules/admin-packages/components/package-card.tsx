'use client';

import messages from '@/i18n/messages/ar.json';
import { formatMoney } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/icon';

import type { PackageListItem } from '../api/packages-api';
import styles from './packages.module.css';

const copy = messages.admin.packagesPage;

// Two stacked sheets. The frame draws the share glyph here, which reads as "share": the owner asked for a copy one.
function CopyIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="16"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.9"
      viewBox="0 0 24 24"
      width="16"
    >
      <rect height="12" rx="2" width="12" x="9" y="9" />
      <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
    </svg>
  );
}

export type PackageCardActions = {
  onDelete: () => void;
  onDuplicate: () => void;
  onEdit: () => void;
  onMove: (step: -1 | 1) => void;
  onToggle: () => void;
};

// design/AdmPackages.dc.html .pan.t0: the name and the status chip, the price (26px) and the actions. The frame's «ما تشمله»
// text is the items list, which the list answer only counts, so the card shows the count and the duration. The price is
// shown as the API sent it; with no price the note is shown, never a computed value.
export function PackageCard({
  actions,
  isFirst,
  isLast,
  pack,
}: {
  actions: PackageCardActions;
  isFirst: boolean;
  isLast: boolean;
  pack: PackageListItem;
}) {
  const name = pack.title;
  const label = (text: string) => `${text}: ${name}`;

  return (
    <article className={styles.card}>
      <div className={styles.cardHead}>
        <b>{name}</b>
        <span className={`${styles.chip} ${pack.isActive ? styles.chipOk : styles.chipGray}`}>
          {pack.isActive ? copy.status.active : copy.status.hidden}
        </span>
      </div>
      <div
        className={styles.price}
        title={pack.price === null ? (pack.priceNote ?? undefined) : undefined}
      >
        {pack.price === null ? (pack.priceNote ?? copy.card.noPrice) : formatMoney(pack.price)}
      </div>
      <div className={styles.cardMeta}>
        {pack.durationText}
        {pack.durationText ? ' · ' : ''}
        {copy.card.items.replace('{count}', String(pack.itemCount))}
        {pack.badgeText ? <span className={styles.badge}>{pack.badgeText}</span> : null}
      </div>
      <div className={styles.acts}>
        <button
          aria-label={label(copy.card.edit)}
          className={styles.iconButton}
          type="button"
          onClick={actions.onEdit}
        >
          <Icon name="settings" size="sm" />
        </button>
        <button
          aria-label={label(pack.isActive ? copy.card.hide : copy.card.show)}
          className={styles.iconButton}
          type="button"
          onClick={actions.onToggle}
        >
          <Icon name="eye" size="sm" />
        </button>
        <button
          aria-label={label(copy.card.duplicate)}
          className={styles.iconButton}
          title={copy.card.duplicate}
          type="button"
          onClick={actions.onDuplicate}
        >
          <CopyIcon />
        </button>
        <button
          aria-label={label(copy.card.earlier)}
          className={styles.iconButton}
          disabled={isFirst}
          type="button"
          onClick={() => actions.onMove(-1)}
        >
          <Icon name="chev-r" size="sm" />
        </button>
        <button
          aria-label={label(copy.card.later)}
          className={styles.iconButton}
          disabled={isLast}
          type="button"
          onClick={() => actions.onMove(1)}
        >
          <Icon name="chev-l" size="sm" />
        </button>
        <button
          aria-label={label(copy.card.delete)}
          className={styles.iconButton}
          type="button"
          onClick={actions.onDelete}
        >
          <Icon name="trash" size="sm" />
        </button>
      </div>
    </article>
  );
}
