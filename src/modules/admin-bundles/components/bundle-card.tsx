'use client';

import messages from '@/i18n/messages/ar.json';
import { formatMoney, formatNumber } from '@/shared/lib/format';
import { BookCover } from '@/shared/ui/book-cover';
import { Icon } from '@/shared/ui/icon';
import { Skeleton } from '@/shared/ui/skeleton';

import { getAdminBundle, type AdminBundle } from '../api/bundles-api';
import { useLoad } from '../hooks/use-load';
import styles from './bundles.module.css';

const copy = messages.admin.bundles;
const pricingCopy = messages.admin.pricing;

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
// the saving, the state chip and the edit and delete buttons. The list answer has no books and no computed price, so
// the card reads the details of its own bundle (BACKEND REQUEST: books and prices in the list item).
export function BundleCard({ bundle, onDelete, onEdit }: BundleCardProps) {
  const details = useLoad(() => getAdminBundle(bundle.id));
  const state = stateOf(bundle);
  const data = details.data;

  return (
    <li className={styles.bundleCard}>
      <div aria-label={copy.coversLabel} className={styles.covers} role="group">
        {data ? (
          data.items.map((item) => (
            <span key={item.bookId} className={styles.cover}>
              <BookCover as="div" title={item.title} variantKey={item.slug} />
            </span>
          ))
        ) : details.error ? null : (
          <Skeleton shape="block" size="lg" />
        )}
      </div>
      <b className={styles.bundleTitle}>{bundle.title}</b>
      <div className={styles.rowc}>
        <span>{copy.books.replace('{count}', formatNumber(bundle.bookCount))}</span>
        {data ? (
          <span>
            <b>{formatMoney(data.price)}</b>
            {data.saving > 0 ? (
              <>
                {' '}
                <s className={styles.was}>{formatNumber(data.booksTotal)}</s>
              </>
            ) : null}
          </span>
        ) : details.error ? (
          <button className={styles.softButton} type="button" onClick={details.reload}>
            {copy.retryDetails}
          </button>
        ) : (
          <Skeleton shape="line" size="sm" />
        )}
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
