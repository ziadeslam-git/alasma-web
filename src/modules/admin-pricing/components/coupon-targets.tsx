'use client';

import { useEffect, useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { BookOptionPicker, getAdminBook } from '@/modules/admin-books';
import { MultiSelect } from '@/shared/ui/admin/form';
import { Field } from '@/shared/ui/field';

import { listCouponCategories } from '../api/coupons-api';
import { useLoad } from '../hooks/use-load';
import styles from './pricing.module.css';

const copy = messages.admin.pricing.coupons.targets;

export type CouponTargetsProps = {
  bookIds: readonly string[];
  categoryIds: readonly string[];
  onBooksChange: (ids: string[]) => void;
  onCategoriesChange: (ids: string[]) => void;
};

// The titles of the chosen books. A book that was just picked or loaded with the coupon is read once
// (GET /admin/books/{id}); until then (or if it fails) the chip shows the book's number.
function useBookTitles(ids: readonly string[]) {
  const [titles, setTitles] = useState<ReadonlyMap<string, string>>(new Map());
  const asked = useRef(new Set<string>());

  useEffect(() => {
    for (const id of ids) {
      if (asked.current.has(id)) continue;
      asked.current.add(id);
      getAdminBook(Number(id))
        .then((book) => setTitles((current) => new Map(current).set(id, book.title)))
        .catch(() => undefined);
    }
  }, [ids]);

  return titles;
}

// «يُطبَّق على كتب أو أقسام محددة»: both lists empty means the coupon is not limited. Sections come from the tree of
// categories; books are added one at a time through the shared searchable picker and listed as removable chips.
export function CouponTargets({
  bookIds,
  categoryIds,
  onBooksChange,
  onCategoriesChange,
}: CouponTargetsProps) {
  const categories = useLoad(listCouponCategories);
  const titles = useBookTitles(bookIds);

  return (
    <>
      <div className={styles.full}>
        <Field hint={copy.hint} label={copy.categories}>
          <MultiSelect
            isDisabled={categories.data === null}
            options={(categories.data ?? []).map((item) => ({
              label: item.name,
              value: String(item.id),
            }))}
            value={categoryIds}
            onChange={onCategoriesChange}
          />
        </Field>
      </div>
      <div className={styles.full}>
        <Field label={copy.books}>
          <BookOptionPicker
            emptyLabel={copy.addBook}
            value=""
            onChange={(id) => {
              if (id !== '' && !bookIds.includes(id)) onBooksChange([...bookIds, id]);
            }}
          />
        </Field>
        {bookIds.length > 0 ? (
          <ul aria-label={copy.chosenBooks} className={styles.targetList}>
            {bookIds.map((id) => {
              const title = titles.get(id) ?? copy.bookNumber.replace('{id}', id);

              return (
                <li key={id} className={styles.targetItem}>
                  <span>{title}</span>
                  <button
                    aria-label={`${copy.removeBook}: ${title}`}
                    className={styles.targetRemove}
                    type="button"
                    onClick={() => onBooksChange(bookIds.filter((item) => item !== id))}
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </>
  );
}
