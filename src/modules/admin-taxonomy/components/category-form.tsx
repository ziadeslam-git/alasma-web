'use client';

import { useMemo } from 'react';

import messages from '@/i18n/messages/ar.json';
import { FormBanner, maxLength, required, useAdminForm } from '@/shared/ui/admin/form';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Input, Select } from '@/shared/ui/input';
import { SaveIcon } from '@/shared/ui/progress/spinner';

import {
  createAdminCategory,
  updateAdminCategory,
  type AdminCategory,
} from '../api/categories-api';
import { nextOrder, parentOptions } from '../lib/category-tree';
import styles from './taxonomy.module.css';

const copy = messages.admin.taxonomy;
const categoriesCopy = copy.categories;
const NAME_MAX = 200;

type CategoryValues = { isActive: boolean; name: string; parentId: string };

export type CategoryFormProps = {
  categories: readonly AdminCategory[];
  onCancel: () => void;
  onSaved: (parentId: number | null) => void;
  editing?: AdminCategory;
};

// design/AdmCategories.dc.html, the side card: name, parent, visible switch. The slug is the API's own; the order is
// changed from the list (up / down), so a new category goes last and an edited one keeps its place.
export function CategoryForm({ categories, editing, onCancel, onSaved }: CategoryFormProps) {
  const initialValues = useMemo<CategoryValues>(
    () => ({
      isActive: editing?.isActive ?? true,
      name: editing?.name ?? '',
      parentId: editing?.parentId == null ? '' : String(editing.parentId),
    }),
    [editing],
  );
  const options = useMemo(
    () => parentOptions(categories, editing?.id ?? null),
    [categories, editing],
  );
  const isLocked =
    editing !== undefined && categories.some((category) => category.parentId === editing.id);
  const form = useAdminForm<CategoryValues>({
    initialValues,
    onSubmit: async (values) => {
      const body = {
        isActive: values.isActive,
        name: values.name.trim(),
        parentId: values.parentId === '' ? null : Number(values.parentId),
      };

      if (editing) {
        await updateAdminCategory(editing.id, { ...body, displayOrder: editing.displayOrder });
      } else {
        await createAdminCategory({ ...body, displayOrder: nextOrder(categories, body.parentId) });
      }

      onSaved(body.parentId);
    },
    schema: { name: [required<string>(), maxLength(NAME_MAX)] },
  });
  const { errors, setValue, values } = form;

  return (
    <form className={styles.pan} noValidate onSubmit={form.handleSubmit}>
      <h3>{editing ? categoriesCopy.formEdit : categoriesCopy.formNew}</h3>
      <FormBanner message={form.formError} />
      <div className={styles.side}>
        <Field error={errors.name} label={categoriesCopy.name} required>
          <Input
            placeholder={categoriesCopy.namePlaceholder}
            value={values.name}
            onChange={(event) => setValue('name', event.target.value)}
          />
        </Field>
        <Field error={errors.parentId} label={categoriesCopy.parent}>
          <Select
            disabled={isLocked}
            value={values.parentId}
            onChange={(event) => setValue('parentId', event.target.value)}
          >
            <option value="">{categoriesCopy.noParent}</option>
            {options.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
          {isLocked ? <small className={styles.hint}>{categoriesCopy.parentLocked}</small> : null}
        </Field>
        <label className={styles.trow}>
          <b>{categoriesCopy.isActive}</b>
          <span className={styles.sw}>
            <input
              checked={values.isActive}
              role="switch"
              type="checkbox"
              onChange={(event) => setValue('isActive', event.target.checked)}
            />
            <i />
          </span>
        </label>
      </div>
      <p className={styles.note}>{copy.lastWriteWins}</p>
      <div className={styles.cardActions}>
        <button className={styles.addButton} disabled={form.isSubmitting} type="submit">
          {copy.save}
          <SaveIcon isBusy={form.isSubmitting} />
        </button>
        {editing ? (
          <Button onClick={onCancel} variant="outline">
            {categoriesCopy.cancelEdit}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
