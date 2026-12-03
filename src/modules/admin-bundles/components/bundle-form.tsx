'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { mapApiError } from '@/shared/lib/api/admin';
import { formatMoney } from '@/shared/lib/format';
import {
  DateInput,
  FormBanner,
  maxLength,
  required,
  useAdminForm,
  type Rule,
} from '@/shared/ui/admin/form';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Input, Select, Textarea } from '@/shared/ui/input';
import { Skeleton } from '@/shared/ui/skeleton';

import {
  BUNDLE_PRICING_TYPES,
  createAdminBundle,
  getAdminBundle,
  setAdminBundleStatus,
  updateAdminBundle,
  type AdminBundle,
  type AdminBundleDetails,
} from '../api/bundles-api';
import { useLoad } from '../hooks/use-load';
import { useOperation } from '../hooks/use-operation';
import {
  EMPTY_BUNDLE_VALUES,
  bundleToValues,
  buildBundleFormData,
  hasInvalidQuantity,
  isInvalidPrice,
  type BundleFormValues,
} from '../lib/bundle-form';
import { BookPicker } from './book-picker';
import styles from './bundles.module.css';
import { ImageField } from './image-field';

const copy = messages.admin.bundles;
const fieldsCopy = copy.fields;
const errorsCopy = copy.errors;
const TITLE_MAX = 200;
const DESCRIPTION_MAX = 2000;

export type BundleFormProps = {
  onCancel: () => void;
  onChanged: () => void;
  onSaved: () => void;
  editing?: AdminBundle;
};

type BodyProps = BundleFormProps & { details?: AdminBundleDetails };

function BundleFormBody({ details, editing, onCancel, onChanged, onSaved }: BodyProps) {
  const [isActive, setActive] = useState(details?.isActive ?? true);
  const [isTitleTaken, setTitleTaken] = useState(false);
  const [image, setImage] = useState<File | null>(null);
  const [isImageRemoved, setImageRemoved] = useState(false);
  const statusOperation = useOperation();
  const startsRef = useRef('');
  const typeRef = useRef(details?.pricingType ?? EMPTY_BUNDLE_VALUES.pricingType);
  const initialValues = useMemo(
    () => (details ? bundleToValues(details) : EMPTY_BUNDLE_VALUES),
    [details],
  );
  const priceRule = (name: 'FixedPrice' | 'PercentOff'): Rule<string> => {
    return (value) => {
      if (typeRef.current !== name) return null;

      return isInvalidPrice(value, name)
        ? name === 'PercentOff'
          ? errorsCopy.valuePercent
          : errorsCopy.valueFixed
        : null;
    };
  };
  const schema = useMemo(
    () => ({
      description: [maxLength(DESCRIPTION_MAX)],
      discountPercent: [priceRule('PercentOff')],
      endsAt: [
        (value: string) =>
          value !== '' && startsRef.current !== '' && value < startsRef.current
            ? errorsCopy.range
            : null,
      ],
      fixedPrice: [priceRule('FixedPrice')],
      items: [
        (value: BundleFormValues['items']) => {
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
        image,
        isEdit: Boolean(editing),
        removeImage: isImageRemoved && image === null,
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

  useEffect(() => {
    startsRef.current = values.startsAt;
    typeRef.current = values.pricingType;
  });

  const isPercent = values.pricingType === 'PercentOff';

  async function toggleActive(next: boolean) {
    if (!editing) return;

    const saved = await statusOperation.run(() => setAdminBundleStatus(editing.id, next));

    if (!saved) return;

    setActive(saved.isActive);
    setValue('isActive', saved.isActive);
    onChanged();
  }

  return (
    <form className={styles.pan} noValidate onSubmit={form.handleSubmit}>
      <h3>{editing ? copy.formEdit : copy.formNew}</h3>
      <FormBanner message={form.formError} />
      <div className={styles.fg}>
        <div className={styles.full}>
          <Field
            error={errors.title ?? (isTitleTaken ? errorsCopy.duplicate : undefined)}
            label={fieldsCopy.title}
            required
          >
            <Input
              value={values.title}
              onChange={(event) => {
                setTitleTaken(false);
                setValue('title', event.target.value);
              }}
            />
          </Field>
        </div>
        <div className={styles.full}>
          <Field error={errors.description} label={fieldsCopy.description}>
            <Textarea
              value={values.description}
              onChange={(event) => setValue('description', event.target.value)}
            />
          </Field>
        </div>
        <div className={styles.full}>
          <BookPicker
            error={errors.items}
            items={values.items}
            onChange={(items) => setValue('items', items)}
          />
        </div>
        <Field label={fieldsCopy.pricingType}>
          <Select
            value={values.pricingType}
            onChange={(event) =>
              setValue('pricingType', event.target.value as BundleFormValues['pricingType'])
            }
          >
            {BUNDLE_PRICING_TYPES.map((type) => (
              <option key={type} value={type}>
                {copy.pricingTypes[type]}
              </option>
            ))}
          </Select>
        </Field>
        {isPercent ? (
          <Field error={errors.discountPercent} label={fieldsCopy.discountPercent} required>
            <Input
              inputMode="decimal"
              value={values.discountPercent}
              onChange={(event) => setValue('discountPercent', event.target.value)}
            />
          </Field>
        ) : (
          <Field error={errors.fixedPrice} label={fieldsCopy.fixedPrice} required>
            <Input
              inputMode="decimal"
              value={values.fixedPrice}
              onChange={(event) => setValue('fixedPrice', event.target.value)}
            />
          </Field>
        )}
        <div className={styles.full}>
          <Field label={fieldsCopy.startsAt}>
            <DateInput
              mode="date"
              value={values.startsAt}
              onChange={(next) => setValue('startsAt', next)}
            />
          </Field>
        </div>
        <div className={styles.full}>
          <Field error={errors.endsAt} label={fieldsCopy.endsAt}>
            <DateInput
              isEndOfDay
              mode="date"
              value={values.endsAt}
              onChange={(next) => setValue('endsAt', next)}
            />
          </Field>
        </div>
        <div className={styles.full}>
          <ImageField
            currentUrl={isImageRemoved ? undefined : (details?.imageUrl ?? undefined)}
            isRemoved={isImageRemoved}
            onPick={(file) => {
              setImage(file);
              setImageRemoved(false);
            }}
            onRemove={() => {
              setImage(null);
              setImageRemoved(true);
            }}
          />
        </div>
      </div>
      {editing ? (
        <label className={styles.trow}>
          <span>
            <b>{copy.isActive}</b>
            <small className={styles.hint}>{copy.isActiveHint}</small>
          </span>
          <span className={styles.sw}>
            <input
              checked={isActive}
              disabled={statusOperation.isPending}
              role="switch"
              type="checkbox"
              onChange={(event) => void toggleActive(event.target.checked)}
            />
            <i />
          </span>
        </label>
      ) : null}
      {statusOperation.error ? (
        <p className={styles.error} role="alert">
          {statusOperation.error}
        </p>
      ) : null}
      {details ? (
        <dl className={styles.stats}>
          <div>
            <dt>{copy.preview.booksTotal}</dt>
            <dd>{formatMoney(details.booksTotal)}</dd>
          </div>
          <div>
            <dt>{copy.preview.price}</dt>
            <dd>{formatMoney(details.price)}</dd>
          </div>
          <div>
            <dt>{copy.preview.saving}</dt>
            <dd>{formatMoney(details.saving)}</dd>
          </div>
        </dl>
      ) : null}
      <div className={styles.cardActions}>
        <button className={styles.addButton} disabled={form.isSubmitting} type="submit">
          {messages.admin.pricing.save}
        </button>
        {editing ? (
          <Button onClick={onCancel} variant="outline">
            {messages.admin.pricing.cancelEdit}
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

// The side card of design/AdmBundles.dc.html (إنشاء Bundle). Editing reads the details first (the items with their
// prices, and the price and the saving the API computed). The caller gives the card a key, so a new row starts a new
// form.
export function BundleForm(props: BundleFormProps) {
  if (props.editing) return <EditingBundle {...props} editing={props.editing} />;

  return <BundleFormBody {...props} />;
}
