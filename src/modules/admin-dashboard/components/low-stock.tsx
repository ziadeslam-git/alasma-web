'use client';

import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { hasPermission } from '@/modules/admin-shell';
import { useAuth } from '@/modules/auth';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { routes } from '@/shared/config/routes';
import { formatNumber } from '@/shared/lib/format';
import { Icon } from '@/shared/ui/icon';

import { getLowStockBooks, type LowStockBook } from '../api/dashboard-api';
import { useCard } from '../hooks/use-card';
import { CardState } from './card-state';
import styles from './dashboard.module.css';

const copy = messages.admin.dashboard;
const LIST_PATH = `${routes.admin}/books?view=lowStock`;

function StockCard({ book, isDark }: { book: LowStockBook; isDark: boolean }) {
  return (
    <div className={isDark ? `${styles.sk} ${styles.skDark}` : `${styles.sk} ${styles.skGreen}`}>
      <span className={styles.st}>
        {copy.lowStock.left.replace('{count}', formatNumber(book.stockQuantity))}
      </span>
      <div>
        <div className={styles.skTitle}>{book.title}</div>
        <small className={styles.skMeta}>{copy.lowStock.meta}</small>
      </div>
    </div>
  );
}

// "مخزون منخفض" of the frame: the first books the API says are low on stock. The frame's author line and "restock"
// button have no backend (no authors in the list item, no restock endpoint): they are drawn inert, next to "view all".
export function LowStock({ refreshKey }: { refreshKey: number }) {
  const { user } = useAuth();
  const canSee = hasPermission(user?.permissions ?? [], ADMIN_PERMISSIONS.booksEdit);
  const card = useCard(
    () => (canSee ? getLowStockBooks() : Promise.resolve([])),
    String(refreshKey),
  );

  if (!canSee) return null;

  return (
    <section aria-label={copy.lowStock.title} className={styles.pan}>
      <div className={styles.panHead}>
        <h2 className={styles.panH2Sm}>
          <span className={styles.ico}>
            <Icon name="package" size="sm" />
          </span>
          {copy.lowStock.title}
        </h2>
        <div className={styles.panActions}>
          <button className={styles.btnSoft} disabled title={messages.admin.nav.soon} type="button">
            <Icon name="plus" size="sm" />
            {copy.lowStock.restock}
          </button>
          <Link className={styles.btnSoft} href={LIST_PATH}>
            {copy.lowStock.viewAll}
          </Link>
        </div>
      </div>
      <CardState
        error={card.error}
        hasData={card.data !== null}
        isLoading={card.isLoading}
        onRetry={card.retry}
      >
        {card.data && card.data.length > 0 ? (
          <div className={styles.stk}>
            {card.data.map((book, index) => (
              <StockCard key={book.id} book={book} isDark={index % 2 === 0} />
            ))}
          </div>
        ) : (
          <p className={styles.muted}>{copy.lowStock.empty}</p>
        )}
      </CardState>
    </section>
  );
}
