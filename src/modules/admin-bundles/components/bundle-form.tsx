'use client';

import { useMemo, useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { BookOptionPicker } from '@/modules/admin-books';
import { mapApiError } from '@/shared/lib/api/admin';
import { FormBanner, maxLength, required, useAdminForm, type Rule } from '@/shared/ui/admin/form';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Icon } from '@/shared/ui/icon';
import { Input } from '@/shared/ui/input';
import { Skeleton } from '@/shared/ui/skeleton';
import { SaveIcon } from '@/shared/ui/progress/spinner';

import {
  createAdminBundle,
  getAdminBundle,
  updateAdminBundle,
  type AdminBundle,
  type AdminBundleDetails,
} from '../api/bundles-api';
import { useLoad } from '../hooks/use-load';
import {
  EMPTY_BUNDLE_VALUES,
  bundleToValues,
  buildBundleFormData,
  hasInvalidQuantity,
  isInvalidPrice,
  type BundleFormValues,
} from '../lib/bundle-form';
import styles from './bundles.module.css';

const copy = messages.admin.bundles;
const fieldsCopy = copy.fields;
const errorsCopy = copy.errors;
const TITLE_MAX = 200;

type Items = BundleFormValues['items'];

type BookSelectProps = { items: Items; onChange: (items: Items) => void };

// The frame's «الكتب» control: a search over every book that adds one to the list, then the chosen books with their
// quantity. A book already in the list is not added twice.
function BookSelect({ items, onChange }: BookSelectProps) {
  function add(bookId: string, title: string) {
    const id = Number(bookId);

    if (!bookId || items.some((item) => item.bookId === id)) return;

    onChange([...items, { bookId: id, quantity: '1', title }]);
  }

  return (
    <div>
      <Field label={fieldsCopy.books}>
        <BookOptionPicker emptyLabel={copy.addBooks} value="" onChange={add} />
      </Field>
      {items.length > 0 ? (
        <ul className={styles.chosen}>
          {items.map((item) => (
            <li key={item.bookId}>
              <span>{item.title}</span>
              <Input
                aria-label={`${copy.quantity} ${item.title}`}
                className={styles.qty}
                inputMode="numeric"
                value={item.quantity}
                onChange={(event) =>
                  onChange(
                    items.map((row) =>
                      row.bookId === item.bookId ? { ...row, quantity: event.target.value } : row,
                    ),
                  )
                }
              />
              <button
                aria-label={`${copy.remove} ${item.title}`}
                className={styles.iconButton}
                type="button"
                onClick={() => onChange(items.filter((row) => row.bookId !== item.bookId))}
              >
                <Icon name="trash" size="sm" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export type BundleFormProps = {
  onCancel: () => void;
  onSaved: () => void;
  editing?: AdminBundle;
};

type BodyProps = BundleFormProps & { details?: AdminBundleDetails };

function BundleFormBody({ details, editing, onCancel, onSaved }: BodyProps) {
  const [isTitleTaken, setTitleTaken] = useState(false);
  const typeRef = useRef(details?.pricingType ?? EMPTY_BUNDLE_VALUES.pricingType);
  const initialValues = useMemo(
    () => (details ? bundleToValues(details) : EMPTY_BUNDLE_VALUES),
    [details],
  );
  const isPercent = details?.pricingType === 'PercentOff';
  const priceRule = (name: 'FixedPrice' | 'PercentOff'): Rule<string> => {
    return (value) => {
      if (typeRef.current !== name) return null;

      if (!isInvalidPrice(value, name)) return null;

      return name === 'PercentOff' ? errorsCopy.valuePercent : errorsCopy.valueFixed;
    };
  };
  const schema = useMemo(
    () => ({
      discountPercent: [priceRule('PercentOff')],
      fixedPrice: [priceRule('FixedPrice')],
      items: [
        (value: Items) => {
          if (value.length === 0) return errorsCopy.items;

          return hasInvalidQuantity(value) ? errorsCopy.quantity : null;
        },
      ],
      title: [required<string>(), maxLength(TITLE_MAX)],
    }),
    [],
  );
  const form = useAdminForm<BundleFormValues>({
    initialValues,
    onSubmit: async (values) => {
      const body = buildBundleFormData(values, {
        image: null,
        isEdit: Boolean(editing),
        removeImage: false,
      });

      try {
        if (editing) await updateAdminBundle(editing.id, body);
        else await createAdminBundle(body);
      } catch (cause) {
        const mapped = mapApiError(cause);

        // A taken name is the one 409 that is the title field's own error.
        if (mapped.status === 409 && mapped.kind === 'business') {
          setTitleTaken(true);

          return;
        }

        throw cause;
      }

      onSaved();
    },
    schema,
  });
  const { errors, setValue, values } = form;

  return (
    <form
      className={`${styles.pan} ${styles.formPanel}`}
      id="bundle-form"
      noValidate
      onSubmit={form.handleSubmit}
    >
      <h2>{editing ? copy.formEdit : copy.formNew}</h2>
      <FormBanner message={form.formError} />
      <div className={styles.fg}>
        <Field
          error={errors.title ?? (isTitleTaken ? errorsCopy.duplicate : undefined)}
          label={fieldsCopy.title}
        >
          <Input
            value={values.title}
            onChange={(event) => {
              setTitleTaken(false);
              setValue('title', event.target.value);
            }}
          />
        </Field>
        {isPercent ? (
          <Field error={errors.discountPercent} label={fieldsCopy.discountPercent}>
            <Input
              inputMode="decimal"
              value={values.discountPercent}
              onChange={(event) => setValue('discountPercent', event.target.value)}
            />
          </Field>
        ) : (
          <Field error={errors.fixedPrice} label={fieldsCopy.fixedPrice}>
            <Input
              inputMode="decimal"
              value={values.fixedPrice}
              onChange={(event) => setValue('fixedPrice', event.target.value)}
            />
          </Field>
        )}
        <div className={styles.full}>
          <BookSelect items={values.items} onChange={(items) => setValue('items', items)} />
          {errors.items ? (
            <p className={styles.error} role="alert">
              {errors.items}
            </p>
          ) : null}
        </div>
      </div>
      <div className={styles.cardActions}>
        <button className={styles.addButton} disabled={form.isSubmitting} type="submit">
          <SaveIcon isBusy={form.isSubmitting} />
          {copy.save}
        </button>
        {editing ? (
          <Button onClick={onCancel} variant="outline">
            {copy.cancelEdit}
          </Button>
        ) : null}
      </div>
    </form>
  );
}

function EditingBundle(props: BundleFormProps & { editing: AdminBundle }) {
  const { editing } = props;
  const load = useLoad(() => getAdminBundle(editing.id));

  if (load.error) {
    return (
      <div className={styles.pan}>
        <p className={styles.error} role="alert">
          {errorsCopy.loadFailed}
        </p>
        <Button onClick={load.reload} variant="outline">
          {messages.admin.pricing.retry}
        </Button>
      </div>
    );
  }

  if (!load.data) {
    return (
      <div className={styles.pan}>
        <Skeleton shape="block" size="lg" />
      </div>
    );
  }

  return <BundleFormBody {...props} details={load.data} />;
}

// The «إنشاء Bundle» panel of design/AdmBundles.dc.html, full width below the cards. Editing reads the details first.
// The caller gives the panel a key, so a new row starts a new form.
export function BundleForm(props: BundleFormProps) {
  if (props.editing) return <EditingBundle {...props} editing={props.editing} />;

  return <BundleFormBody {...props} />;
}
