'use client';

import messages from '@/i18n/messages/ar.json';
import { formatDate } from '@/shared/lib/format';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';

import type { AdminBanner, BannerState } from '../api/banners-api';
import styles from './banners.module.css';

const copy = messages.admin.bannersPage;

const chipClass: Record<BannerState, string> = {
  Active: styles.chipOk ?? '',
  Expired: styles.chipGray ?? '',
  Hidden: styles.chipGray ?? '',
  Scheduled: styles.chipIn ?? '',
};

export type BannerHandlers = {
  isBusy: boolean;
  onDelete: (banner: AdminBanner) => void;
  onDragStart: (banner: AdminBanner) => void;
  onDropOn: (banner: AdminBanner) => void;
  onEdit: (banner: AdminBanner) => void;
  onMove: (banner: AdminBanner, step: -1 | 1) => void;
};

// «1 أكتوبر 2026 – 31 أكتوبر 2026»; one open end reads «من …» or «حتى …», no dates reads «دائم».
function periodOf(banner: AdminBanner) {
  if (banner.startsAt && banner.endsAt) {
    return (
      <>
        <span
          className={styles.dateLine}
        >{`${copy.periodFrom} ${formatDate(banner.startsAt)}`}</span>
        <span className={styles.dateLine}>{`${copy.periodTo} ${formatDate(banner.endsAt)}`}</span>
      </>
    );
  }

  if (banner.startsAt) {
    return (
      <span className={styles.nowrap}>{`${copy.periodFrom} ${formatDate(banner.startsAt)}`}</span>
    );
  }

  if (banner.endsAt) {
    return <span className={styles.nowrap}>{`${copy.periodTo} ${formatDate(banner.endsAt)}`}</span>;
  }

  return copy.periodOpen;
}

function placementOf(placement: string): string {
  return placement.toLowerCase() === 'home' ? copy.placements.home : placement;
}

// The columns of design/AdmBanners.dc.html: banner (thumbnail + title), place, period, status, actions. The move
// buttons are not in the frame: the contract has a reorder call and the task asks for a keyboard way to use it.
export function buildBannerColumns(
  handlers: BannerHandlers,
  ids: number[],
): DataTableColumn<AdminBanner>[] {
  return [
    {
      cell: (banner) => {
        const title = banner.title || copy.untitled;

        return (
          <div
            className={styles.cellBanner}
            draggable={!handlers.isBusy}
            onDragOver={(event) => event.preventDefault()}
            onDragStart={() => handlers.onDragStart(banner)}
            onDrop={() => handlers.onDropOn(banner)}
          >
            {/* A stored banner image: next/image cannot optimize it for the admin table. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" className={styles.thumb} src={banner.imageUrl} />
            <b className={styles.bannerTitle}>{title}</b>
          </div>
        );
      },
      header: copy.columns.banner,
      id: 'banner',
    },
    { cell: (banner) => placementOf(banner.placement), header: copy.columns.place, id: 'place' },
    { cell: (banner) => periodOf(banner), header: copy.columns.period, id: 'period' },
    {
      cell: (banner) => (
        <span className={`${styles.chip} ${chipClass[banner.state]}`}>
          {copy.status[banner.state]}
        </span>
      ),
      header: copy.columns.status,
      id: 'status',
    },
    {
      cell: (banner) => {
        const name = banner.title || copy.untitled;
        const isFirst = ids[0] === banner.id;
        const isLast = ids[ids.length - 1] === banner.id;

        return (
          <>
            <button
              aria-label={`${copy.moveUp}: ${name}`}
              className={styles.iconButton}
              disabled={handlers.isBusy || isFirst}
              type="button"
              onClick={() => handlers.onMove(banner, -1)}
            >
              <Icon name="up" size="sm" />
            </button>
            <button
              aria-label={`${copy.moveDown}: ${name}`}
              className={styles.iconButton}
              disabled={handlers.isBusy || isLast}
              type="button"
              onClick={() => handlers.onMove(banner, 1)}
            >
              <Icon name="down" size="sm" />
            </button>
            <button
              aria-label={`${copy.edit}: ${name}`}
              className={styles.iconButton}
              type="button"
              onClick={() => handlers.onEdit(banner)}
            >
              <Icon name="settings" size="sm" />
            </button>
            <button
              aria-label={`${copy.delete}: ${name}`}
              className={styles.iconButton}
              type="button"
              onClick={() => handlers.onDelete(banner)}
            >
              <Icon name="trash" size="sm" />
            </button>
          </>
        );
      },
      header: copy.columns.actions,
      id: 'actions',
      isActions: true,
    },
  ];
}
