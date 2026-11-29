'use client';

import Link from 'next/link';

import messages from '@/i18n/messages/ar.json';
import { authorRoute, routes } from '@/shared/config/routes';
import { formatNumber } from '@/shared/lib/format';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';

import type { AdminAuthorListItem } from '../api/authors-api';
import styles from './taxonomy.module.css';

const copy = messages.admin.taxonomy;
const authorsCopy = copy.authors;

export type AuthorColumnsOptions = {
  canManage: boolean;
  onDelete: (author: AdminAuthorListItem) => void;
};

export function authorHref(id: number): string {
  return `${routes.admin}/authors/${id}`;
}

// design/AdmAuthors.dc.html: avatar + name + short bio, books count, account, page state, actions. The list has no
// linked account field: the column stays drawn with a dash.
export function authorColumns({
  canManage,
  onDelete,
}: AuthorColumnsOptions): DataTableColumn<AdminAuthorListItem>[] {
  return [
    {
      cell: (author) => (
        <div className={styles.cellBook}>
          <span className={styles.avatar}>
            {author.photoUrl ? (
              // A stored image of unknown size: next/image cannot optimize it here.
              // eslint-disable-next-line @next/next/no-img-element
              <img alt="" src={author.photoUrl} />
            ) : (
              author.name.slice(0, 1)
            )}
          </span>
          <div>
            <b>{author.name}</b>
            <small>{author.shortBio ?? (author.isHouseAuthor ? authorsCopy.house : '')}</small>
          </div>
        </div>
      ),
      header: authorsCopy.columns.author,
      id: 'author',
      isPrimary: true,
    },
    {
      cell: (author) => authorsCopy.books.replace('{n}', formatNumber(author.booksCount)),
      header: authorsCopy.columns.books,
      id: 'books',
    },
    {
      cell: () => authorsCopy.accountDash,
      header: authorsCopy.columns.account,
      id: 'account',
    },
    {
      cell: (author) => (
        <span className={`${styles.chip} ${author.hasPage ? styles.chipOk : styles.chipGray}`}>
          {author.hasPage ? authorsCopy.pagePublished : authorsCopy.pageHidden}
        </span>
      ),
      header: authorsCopy.columns.page,
      id: 'page',
    },
    {
      cell: (author) => (
        <div className={styles.actionsRow}>
          <Link
            aria-label={`${copy.view} ${author.name}`}
            className={styles.iconButton}
            href={authorRoute(author.slug)}
          >
            <Icon name="eye" size="sm" />
          </Link>
          <Link
            aria-label={`${copy.edit} ${author.name}`}
            className={styles.iconButton}
            href={authorHref(author.id)}
          >
            <Icon name="settings" size="sm" />
          </Link>
          {canManage ? (
            <button
              aria-label={`${copy.delete} ${author.name}`}
              className={styles.iconButton}
              onClick={() => onDelete(author)}
              type="button"
            >
              <Icon name="trash" size="sm" />
            </button>
          ) : null}
        </div>
      ),
      header: authorsCopy.columns.actions,
      id: 'actions',
      isActions: true,
    },
  ];
}
