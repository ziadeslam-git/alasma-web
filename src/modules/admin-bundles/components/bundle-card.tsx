'use client';

import messages from '@/i18n/messages/ar.json';
import { formatMoney, formatNumber } from '@/shared/lib/format';
import { BookCover } from '@/shared/ui/book-cover';
import { Icon } from '@/shared/ui/icon';

import type { AdminBundle } from '../api/bundles-api';
import styles from './bundles.module.css';

const copy = messages.admin.bundles;
const pricingCopy = messages.admin.pricing;
const MAX_COVERS = 3;

// design/AdmBundles.dc.html .sb2: ok / gray. The state comes from the API's own flags.
function stateOf(bundle: AdminBundle): { className: string | undefined; label: string } {
  if (bundle.isExpired) return { className: styles.chipOut, label: copy.state.expired };
  if (!bundle.isActive) return { className: styles.chipGray, label: copy.state.inactive };

  return { className: styles.chipOk, label: copy.state.active };
}

export type BundleCardProps = {
  bundle: AdminBundle;
  onDelete: () => void;
  onEdit: () => void;
};

// One card of the frame's three-card row: the covers, the name, "N books" with the price and the struck price before
// the saving, the state chip and the edit and delete buttons, all from the list item (its books, its price and the
// total of the books): there is no call per card.
export function BundleCard({ bundle, onDelete, onEdit }: BundleCardProps) {
  const state = stateOf(bundle);

  return (
    <li className={styles.bundleCard}>
      <div aria-label={copy.coversLabel} className={styles.covers} role="group">
        {bundle.items.slice(0, MAX_COVERS).map((item) => (
          <span key={item.bookId} className={styles.cover}>
            <BookCover
              as="div"
              imageUrl={item.coverImageUrl}
              title={item.title}
              variantKey={String(item.bookId)}
            />
          </span>
        ))}
      </div>
      <b className={styles.bundleTitle}>{bundle.title}</b>
      <div className={styles.rowc}>
        <span>{copy.books.replace('{count}', formatNumber(bundle.bookCount))}</span>
        <span>
          <b>{formatMoney(bundle.price)}</b>
          {bundle.booksTotal > bundle.price ? (
            <>
              {' '}
              <s className={styles.was}>{formatMoney(bundle.booksTotal)}</s>
            </>
          ) : null}
        </span>
      </div>
      <div className={styles.cardFoot}>
        <span className={`${styles.chip} ${state.className}`}>{state.label}</span>
        <div className={styles.actionsRow}>
          <button
            aria-label={`${pricingCopy.edit} ${bundle.title}`}
            className={styles.iconButton}
            type="button"
            onClick={onEdit}
          >
            <Icon name="settings" size="sm" />
          </button>
          <button
            aria-label={`${pricingCopy.delete} ${bundle.title}`}
            className={styles.iconButton}
            type="button"
            onClick={onDelete}
          >
            <Icon name="trash" size="sm" />
          </button>
        </div>
      </div>
    </li>
  );
}
