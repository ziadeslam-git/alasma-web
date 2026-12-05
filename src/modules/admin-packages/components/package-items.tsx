'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Icon } from '@/shared/ui/icon';
import { Input, Textarea } from '@/shared/ui/input';

import {
  addItem,
  deleteItem,
  ITEM_TYPES,
  reorderItems,
  updateItem,
  type PackageItem,
  type PackageItemType,
} from '../api/packages-api';
import { useNotify } from '../hooks/use-notify';
import { moveTo, shift } from '../lib/reorder';
import styles from './packages.module.css';

const copy = messages.admin.packagesPage.items;

function ItemGroup({
  items,
  onChanged,
  packageId,
  type,
}: {
  items: PackageItem[];
  onChanged: () => void;
  packageId: number;
  type: PackageItemType;
}) {
  const notify = useNotify();
  const sorted = [...items].sort((a, b) => a.displayOrder - b.displayOrder);
  const ids = sorted.map((item) => item.id);
  const [dragId, setDragId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [hasError, setHasError] = useState(false);

  async function run(action: () => Promise<void>) {
    try {
      await action();
    } catch (cause) {
      notify.fail(cause);
    }

    onChanged();
  }

  // The API wants EVERY id of this type once, in the wanted order.
  const reorder = (next: number[]) => {
    if (next !== ids) void run(() => reorderItems(packageId, type, next));
  };

  function startEdit(item: PackageItem | null) {
    setEditingId(item?.id ?? null);
    setTitle(item?.title ?? '');
    setDescription(item?.description ?? '');
    setHasError(false);
  }

  async function save() {
    if (!title.trim()) {
      setHasError(true);

      return;
    }

    const body = { description: description.trim() || null, title: title.trim(), type };

    await run(() =>
      editingId === null ? addItem(packageId, body) : updateItem(packageId, editingId, body),
    );
    startEdit(null);
  }

  return (
    <section aria-label={copy.types[type]} className={styles.itemGroup}>
      <h4>{copy.types[type]}</h4>
      {sorted.length === 0 ? <p className={styles.note}>{copy.empty}</p> : null}
      <ul className={styles.itemList}>
        {sorted.map((item) => (
          <li
            key={item.id}
            draggable
            className={styles.itemRow}
            data-dragging={dragId === item.id ? 'true' : undefined}
            onDragEnd={() => setDragId(null)}
            onDragOver={(event) => event.preventDefault()}
            onDragStart={() => setDragId(item.id)}
            onDrop={() => {
              if (dragId !== null) reorder(moveTo(ids, dragId, item.id));
              setDragId(null);
            }}
          >
            <span aria-hidden="true" className={styles.grip} title={copy.drag}>
              ⋮⋮
            </span>
            <div className={styles.itemText}>
              <b>{item.title}</b>
              {item.description ? <small>{item.description}</small> : null}
            </div>
            <div className={styles.acts}>
              <button
                aria-label={`${copy.earlier}: ${item.title}`}
                className={styles.iconButton}
                disabled={ids[0] === item.id}
                type="button"
                onClick={() => reorder(shift(ids, item.id, -1))}
              >
                <Icon name="up" size="sm" />
              </button>
              <button
                aria-label={`${copy.later}: ${item.title}`}
                className={styles.iconButton}
                disabled={ids[ids.length - 1] === item.id}
                type="button"
                onClick={() => reorder(shift(ids, item.id, 1))}
              >
                <Icon name="down" size="sm" />
              </button>
              <button
                aria-label={`${copy.edit}: ${item.title}`}
                className={styles.iconButton}
                type="button"
                onClick={() => startEdit(item)}
              >
                <Icon name="settings" size="sm" />
              </button>
              <button
                aria-label={`${copy.delete}: ${item.title}`}
                className={styles.iconButton}
                type="button"
                onClick={() => void run(() => deleteItem(packageId, item.id))}
              >
                <Icon name="trash" size="sm" />
              </button>
            </div>
          </li>
        ))}
      </ul>
      <div className={styles.itemForm}>
        <Field
          error={hasError ? copy.titleRequired : undefined}
          label={`${copy.itemTitle} (${copy.types[type]})`}
        >
          <Input value={title} onChange={(event) => setTitle(event.target.value)} />
        </Field>
        <Field label={`${copy.itemDescription} (${copy.types[type]})`}>
          <Textarea value={description} onChange={(event) => setDescription(event.target.value)} />
        </Field>
        <Button variant="outline" onClick={() => void save()}>
          {editingId === null
            ? `${copy.add} ${copy.types[type]}`
            : `${copy.saveItem} ${copy.types[type]}`}
        </Button>
      </div>
    </section>
  );
}

// The three item lists of a package (Feature, Condition, Step); each is reordered on its own.
export function PackageItems({
  items,
  onChanged,
  packageId,
}: {
  items: PackageItem[];
  onChanged: () => void;
  packageId: number;
}) {
  return (
    <section aria-label={copy.title} className={styles.items}>
      <h3>{copy.title}</h3>
      {ITEM_TYPES.map((type) => (
        <ItemGroup
          key={type}
          items={items.filter((item) => item.type === type)}
          packageId={packageId}
          type={type}
          onChanged={onChanged}
        />
      ))}
    </section>
  );
}
