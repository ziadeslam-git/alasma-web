'use client';

import messages from '@/i18n/messages/ar.json';
import type { DataTableColumn } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';

import type { AdminHomeSection } from '../api/home-sections-api';
import styles from './home-sections.module.css';

const copy = messages.admin.homeSectionsPage;

export type SectionHandlers = {
  isBusy: boolean;
  onDragStart: (section: AdminHomeSection) => void;
  onDropOn: (section: AdminHomeSection) => void;
  onMove: (section: AdminHomeSection, step: -1 | 1) => void;
  onToggle: (section: AdminHomeSection) => void;
};

type SectionCopy = Record<string, { content: string; title: string } | undefined>;

// A key this build has no words for still shows, under its own key, so a new backend section is never invisible.
function wordsOf(key: string) {
  return (copy.sections as SectionCopy)[key] ?? { content: copy.unknownContent, title: key };
}

// The columns of design/AdmHome.dc.html: drag handle and number, section, content, status, actions. The frame's
// "edit" gear is left out: the contract has no per-section fields, only the order and the visibility.
export function buildSectionColumns(
  handlers: SectionHandlers,
  keys: string[],
): DataTableColumn<AdminHomeSection>[] {
  return [
    {
      cell: (section) => (
        <div
          className={styles.dragCell}
          draggable={!handlers.isBusy}
          onDragOver={(event) => event.preventDefault()}
          onDragStart={() => handlers.onDragStart(section)}
          onDrop={() => handlers.onDropOn(section)}
        >
          <span aria-hidden="true" className={styles.grip}>
            <Icon name="more" size="sm" />
          </span>
          <span>{keys.indexOf(section.key) + 1}</span>
        </div>
      ),
      header: copy.columns.order,
      id: 'order',
    },
    {
      cell: (section) => <b className={styles.sectionName}>{wordsOf(section.key).title}</b>,
      header: copy.columns.section,
      id: 'section',
    },
    {
      cell: (section) => wordsOf(section.key).content,
      header: copy.columns.content,
      id: 'content',
    },
    {
      cell: (section) => (
        <span className={`${styles.chip} ${section.isVisible ? styles.chipOk : styles.chipGray}`}>
          {section.isVisible ? copy.visible : copy.hidden}
        </span>
      ),
      header: copy.columns.status,
      id: 'status',
    },
    {
      cell: (section) => {
        const name = wordsOf(section.key).title;
        const isFirst = keys[0] === section.key;
        const isLast = keys[keys.length - 1] === section.key;

        return (
          <>
            <button
              aria-label={`${copy.moveUp}: ${name}`}
              className={styles.iconButton}
              disabled={handlers.isBusy || isFirst}
              type="button"
              onClick={() => handlers.onMove(section, -1)}
            >
              <Icon name="up" size="sm" />
            </button>
            <button
              aria-label={`${copy.moveDown}: ${name}`}
              className={styles.iconButton}
              disabled={handlers.isBusy || isLast}
              type="button"
              onClick={() => handlers.onMove(section, 1)}
            >
              <Icon name="down" size="sm" />
            </button>
            <button
              aria-label={`${section.isVisible ? copy.hide : copy.show}: ${name}`}
              aria-pressed={section.isVisible}
              className={styles.iconButton}
              disabled={handlers.isBusy}
              type="button"
              onClick={() => handlers.onToggle(section)}
            >
              <Icon name="eye" size="sm" />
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
