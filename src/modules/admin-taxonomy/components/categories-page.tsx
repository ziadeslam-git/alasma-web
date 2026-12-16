'use client';

import { useMemo, useState, type ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { RequirePermission } from '@/modules/admin-shell';
import { ADMIN_PERMISSIONS } from '@/shared/config/admin-permissions';
import { formatNumber } from '@/shared/lib/format';
import { DataTable, type DataTableColumn } from '@/shared/ui/admin/data-table';
import { Icon } from '@/shared/ui/icon';
import { useToast } from '@/shared/ui/toast';

import {
  deleteAdminCategory,
  listAdminCategories,
  reorderAdminCategories,
  type AdminCategory,
} from '../api/categories-api';
import { useDeleteFlow } from '../hooks/use-delete-flow';
import { useLoad } from '../hooks/use-load';
import { useOperation } from '../hooks/use-operation';
import {
  buildCategoryRows,
  reorderBody,
  visibleCategoryRows,
  type CategoryRow,
} from '../lib/category-tree';
import { CategoryForm } from './category-form';
import { DeleteConfirm } from './delete-confirm';
import styles from './taxonomy.module.css';

const copy = messages.admin.taxonomy;
const categoriesCopy = copy.categories;
// A child starts after the tree line and its elbow (taxonomy.module.css .treeChild).
const INDENT_PX = 44;

type ListProps = { subNav: ReactNode };

function CategoriesList({ subNav }: ListProps) {
  const { show } = useToast();
  const list = useLoad(listAdminCategories);
  const move = useOperation();
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [formKey, setFormKey] = useState(0);
  const flow = useDeleteFlow<AdminCategory>(deleteAdminCategory, list.reload);
  const categories = useMemo(() => list.data ?? [], [list.data]);
  const allRows = useMemo(() => buildCategoryRows(categories), [categories]);
  // Parents start collapsed: the list of 20+ sub-categories stays short until the owner opens a parent.
  const [expanded, setExpanded] = useState<ReadonlySet<number>>(() => new Set());
  const rows = useMemo(() => visibleCategoryRows(allRows, expanded), [allRows, expanded]);

  function toggle(id: number) {
    setExpanded((current) => {
      const next = new Set(current);

      if (!next.delete(id)) next.add(id);

      return next;
    });
  }

  async function shift(row: CategoryRow, step: -1 | 1) {
    const body = reorderBody(row.siblings, row.category.id, step);

    if (!body) return;

    const isDone = await move.run(async () => {
      await reorderAdminCategories(body.parentId, body.categoryIds);

      return true;
    });

    if (!isDone) return;

    show(categoriesCopy.reordered, { closeLabel: messages.admin.toastClose, kind: 'success' });
    list.reload();
  }

  const columns: DataTableColumn<CategoryRow>[] = [
    {
      cell: (row) => (
        <div className={styles.cellBook} style={{ paddingInlineStart: row.depth * INDENT_PX }}>
          {row.childCount > 0 ? (
            <button
              aria-expanded={expanded.has(row.category.id)}
              aria-label={`${expanded.has(row.category.id) ? categoriesCopy.collapse : categoriesCopy.expand} ${row.category.name}`}
              className={styles.treeToggle}
              onClick={() => toggle(row.category.id)}
              type="button"
            >
              <Icon name="down" size="sm" />
            </button>
          ) : null}
          <div>
            <b>
              {row.category.name}
              {row.childCount > 0 ? ` (${formatNumber(row.childCount)})` : ''}
            </b>
          </div>
        </div>
      ),
      header: categoriesCopy.columns.category,
      id: 'category',
      isPrimary: true,
    },
    {
      cell: (row) => formatNumber(row.category.booksCount),
      header: categoriesCopy.columns.books,
      id: 'books',
    },
    {
      cell: (row) => (
        <span
          className={`${styles.chip} ${row.category.isActive ? styles.chipOk : styles.chipGray}`}
        >
          {row.category.isActive ? categoriesCopy.visible : categoriesCopy.hidden}
        </span>
      ),
      header: categoriesCopy.columns.status,
      id: 'status',
    },
    {
      cell: (row) => {
        const index = row.siblings.findIndex((item) => item.id === row.category.id);
        const name = row.category.name;

        return (
          <div className={styles.actionsRow}>
            <button
              aria-label={`${categoriesCopy.moveUp} ${name}`}
              className={styles.iconButton}
              disabled={index <= 0 || move.isPending}
              onClick={() => void shift(row, -1)}
              type="button"
            >
              <Icon name="up" size="sm" />
            </button>
            <button
              aria-label={`${categoriesCopy.moveDown} ${name}`}
              className={styles.iconButton}
              disabled={index >= row.siblings.length - 1 || move.isPending}
              onClick={() => void shift(row, 1)}
              type="button"
            >
              <Icon name="down" size="sm" />
            </button>
            <button
              aria-label={`${copy.edit} ${name}`}
              className={styles.iconButton}
              onClick={() => setEditing(row.category)}
              type="button"
            >
              <Icon name="settings" size="sm" />
            </button>
            <button
              aria-label={`${copy.delete} ${name}`}
              className={styles.iconButton}
              onClick={() => flow.ask(row.category)}
              type="button"
            >
              <Icon name="trash" size="sm" />
            </button>
          </div>
        );
      },
      header: categoriesCopy.columns.actions,
      id: 'actions',
      isActions: true,
    },
  ];

  return (
    <section className={styles.page}>
      {subNav}
      <header className={styles.head}>
        <div>
          <h1 className={styles.title}>{categoriesCopy.title}</h1>
          <p className={styles.subtitle}>{categoriesCopy.subtitle}</p>
        </div>
        <div className={styles.actionsRow}>
          <button
            className={styles.addButton}
            onClick={() => {
              setEditing(null);
              setFormKey((key) => key + 1);
            }}
            type="button"
          >
            <Icon name="plus" size="sm" />
            {categoriesCopy.add}
          </button>
        </div>
      </header>
      {move.error ? (
        <p className={styles.error} role="alert">
          {move.error}
        </p>
      ) : null}
      <div className={styles.two}>
        <div className={styles.panel}>
          <DeleteConfirm
            blocked={flow.blocked}
            name={flow.target?.name ?? null}
            onCancel={flow.cancel}
            onConfirm={flow.confirm}
            onDismissBlocked={flow.dismissBlocked}
          />
          <DataTable
            columns={columns}
            getRowClassName={(row) => {
              if (row.depth > 0) {
                const isLast = row.siblings.at(-1)?.id === row.category.id;

                return `${styles.treeChild} ${isLast ? styles.treeLast : ''}`;
              }

              return expanded.has(row.category.id) && row.childCount > 0
                ? styles.treeParentOpen
                : undefined;
            }}
            getRowKey={(row) => String(row.category.id)}
            isError={list.error !== null}
            isFiltered={false}
            isLoading={list.isLoading}
            onRetry={list.reload}
            rows={rows}
            skeletonRows={6}
          />
        </div>
        <CategoryForm
          key={`${editing?.id ?? 'new'}-${formKey}`}
          categories={categories}
          editing={editing ?? undefined}
          onCancel={() => setEditing(null)}
          onSaved={(parentId) => {
            show(copy.saved, { closeLabel: messages.admin.toastClose, kind: 'success' });
            // The saved category stays in view: its parent opens.
            if (parentId !== null) setExpanded((current) => new Set(current).add(parentId));
            setEditing(null);
            setFormKey((key) => key + 1);
            list.reload();
          }}
        />
      </div>
    </section>
  );
}

// /admin/categories: Categories.Manage. The books sub-navigation comes from the route (modules never import each
// other's UI), already drawn with "الأقسام" as the current pill.
export function CategoriesPage({ subNav }: ListProps) {
  return (
    <RequirePermission permission={ADMIN_PERMISSIONS.categoriesManage}>
      <CategoriesList subNav={subNav} />
    </RequirePermission>
  );
}
