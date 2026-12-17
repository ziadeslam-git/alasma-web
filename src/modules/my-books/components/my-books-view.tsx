'use client';

import { useEffect, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { UnconfirmedEmailBanner } from '@/modules/account';
import { routes } from '@/shared/config/routes';
import { ApiError, getApiErrorMessage } from '@/shared/lib/api';
import { formatNumber } from '@/shared/lib/format';
import { Button, ButtonLink } from '@/shared/ui/button';
import { EmptyState } from '@/shared/ui/empty-state';
import { Pagination } from '@/shared/ui/pagination';
import { Skeleton } from '@/shared/ui/skeleton';

import { getMyBooks, type MyBooksPage } from '../api/my-books-api';
import { MyBookCard } from './my-book-card';
import styles from './my-books.module.css';

const myBooksHref = (page: number) =>
  page > 1 ? `${routes.accountMyBooks}?page=${page}` : routes.accountMyBooks;

// `fixture` renders a ready list without the API (dev preview and tests only).
export function MyBooksView({ page = 1, fixture }: { page?: number; fixture?: MyBooksPage }) {
  const text = messages.myBooks;
  const [data, setData] = useState<MyBooksPage | null>(fixture ?? null);
  const [isLoading, setLoading] = useState(!fixture);
  const [error, setError] = useState<ApiError | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (fixture) return;
    let isActive = true;
    void getMyBooks(page)
      .then((result) => {
        if (isActive) setData(result);
      })
      .catch((cause: unknown) => {
        if (isActive) {
          setError(cause instanceof ApiError ? cause : new ApiError({ kind: 'unknown' }));
        }
      })
      .finally(() => {
        if (isActive) setLoading(false);
      });
    return () => {
      isActive = false;
    };
  }, [fixture, page, reloadKey]);

  // Set in the handler, not in the effect, so the page shows the skeleton while the list is read again.
  const reload = () => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  };

  const hasBooks = Boolean(data && data.items.length > 0);
  const totalPages = data ? Math.ceil(data.totalCount / Math.max(data.pageSize, 1)) : 0;

  return (
    <section className={styles.page}>
      <header className={styles.head}>
        <div className={styles.headText}>
          <h1 className={styles.title}>{text.title}</h1>
          {data && hasBooks ? (
            <p className={styles.subtitle}>
              {text.count.replace('{count}', formatNumber(data.totalCount))}
            </p>
          ) : null}
        </div>
      </header>

      {error?.code === 'email_not_confirmed' ? <UnconfirmedEmailBanner /> : null}

      {isLoading ? (
        <Skeleton shape="card" />
      ) : error && error.code !== 'email_not_confirmed' ? (
        <div className={styles.error} role="alert">
          <p>{text.loadError}</p>
          <p className={styles.errorDetail}>{getApiErrorMessage(error)}</p>
          <Button onClick={reload} variant="outline">
            {text.retry}
          </Button>
        </div>
      ) : data && hasBooks ? (
        <>
          <h2 className={styles.srOnly}>{text.listLabel}</h2>
          <ul aria-label={text.listLabel} className={styles.grid}>
            {data.items.map((book, index) => (
              <li className={styles.item} key={book.bookId}>
                <MyBookCard book={book} priority={index < 3} />
              </li>
            ))}
          </ul>
          {totalPages > 1 ? (
            <Pagination
              buildHref={myBooksHref}
              label={messages.catalog.page.pagination.label}
              nextLabel={messages.catalog.page.pagination.next}
              page={data.page}
              previousLabel={messages.catalog.page.pagination.previous}
              totalPages={totalPages}
            />
          ) : null}
        </>
      ) : !error ? (
        <EmptyState
          action={<ButtonLink href={routes.books}>{text.emptyAction}</ButtonLink>}
          description={text.emptyDescription}
          icon="book-open"
          title={text.emptyTitle}
        />
      ) : null}
    </section>
  );
}
