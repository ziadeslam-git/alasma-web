'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { mapApiError } from '@/shared/lib/api/admin';
import { formatMoney, formatNumber } from '@/shared/lib/format';
import { Skeleton } from '@/shared/ui/skeleton';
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
import { Input, Select } from '@/shared/ui/input';

import {
  COUPON_DISCOUNT_TYPES,
  COUPON_SCOPES,
  createAdminCoupon,
  getAdminCoupon,
  setAdminCouponStatus,
  updateAdminCoupon,
  type AdminCoupon,
  type AdminCouponDetails,
} from '../api/coupons-api';
import { useLoad } from '../hooks/use-load';
import { useOperation } from '../hooks/use-operation';
import {
  couponToValues,
  EMPTY_COUPON_VALUES,
  isInvalidCount,
  isInvalidDiscountValue,
  isInvalidMoney,
  valuesToBody,
  type CouponFormValues,
} from '../lib/coupon-form';
import { CouponTargets } from './coupon-targets';
import styles from './pricing.module.css';

const copy = messages.admin.pricing;
const couponsCopy = copy.coupons;
const fieldsCopy = couponsCopy.fields;
const errorsCopy = couponsCopy.errors;
const CODE_MAX = 50;
const CODE_PATTERN = /^[A-Za-z0-9_-]+$/;

const codeRule: Rule<string> = (value) =>
  value === '' || CODE_PATTERN.test(value.trim()) ? null : errorsCopy.codeFormat;
const moneyRule: Rule<string> = (value) => (isInvalidMoney(value) ? errorsCopy.money : null);
const countRule: Rule<string> = (value) => (isInvalidCount(value) ? errorsCopy.count : null);

export type CouponFormProps = {
  onCancel: () => void;
  onChanged: () => void;
  onSaved: () => void;
  editing?: AdminCoupon;
};

type BodyProps = CouponFormProps & {
  details?: AdminCouponDetails;
};

function CouponFormBody({ details, editing, onCancel, onChanged, onSaved }: BodyProps) {
  const [rowVersion, setRowVersion] = useState(details?.rowVersion ?? '');
  const [isActive, setActive] = useState(details?.isActive ?? true);
  const [isCodeTaken, setCodeTaken] = useState(false);
  const statusOperation = useOperation();
  const startsRef = useRef('');
  const typeRef = useRef(details?.discountType ?? EMPTY_COUPON_VALUES.discountType);
  const initialValues = useMemo(
    () => (details ? couponToValues(details) : EMPTY_COUPON_VALUES),
    [details],
  );
  const schema = useMemo(
    () => ({
      code: [required<string>(), maxLength(CODE_MAX), codeRule],
      discountValue: [
        required<string>(),
        (value: string) =>
          isInvalidDiscountValue(value, typeRef.current)
            ? typeRef.current === 'Percent'
              ? errorsCopy.valuePercent
              : errorsCopy.valueFixed
            : null,
      ],
      endsAt: [
        (value: string) =>
          value !== '' && startsRef.current !== '' && value < startsRef.current
            ? errorsCopy.range
            : null,
      ],
      maxDiscountAmount: [moneyRule],
      maxUsesPerUser: [countRule],
      maxUsesTotal: [countRule],
      minOrderAmount: [moneyRule],
    }),
    [],
  );
  const form = useAdminForm<CouponFormValues>({
    initialValues,
    onSubmit: async (values) => {
      const body = valuesToBody(values);

      try {
        if (editing)
          setRowVersion((await updateAdminCoupon(editing.id, rowVersion, body)).rowVersion);
        else await createAdminCoupon(body);
      } catch (cause) {
        const mapped = mapApiError(cause);

        // A taken code is the one 409 that is a field's own error, not a stale row.
        if (mapped.status === 409 && mapped.kind === 'business') {
          setCodeTaken(true);

          return;
        }

        // A stale row: take the fresh rowVersion, keep what the owner typed, and let the banner say why.
        if (mapped.kind === 'conflict' && editing) {
          setRowVersion((await getAdminCoupon(editing.id)).rowVersion);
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
    typeRef.current = values.discountType;
  });

  const isPercent = values.discountType === 'Percent';

  async function toggleActive(next: boolean) {
    if (!editing) return;

    const saved = await statusOperation.run(() => setAdminCouponStatus(editing.id, next));

    if (!saved) return;

    setActive(saved.isActive);
    setRowVersion(saved.rowVersion);
    onChanged();
  }

  return (
    <form className={styles.pan} noValidate onSubmit={form.handleSubmit}>
      <h3>{editing ? couponsCopy.formEdit : couponsCopy.formNew}</h3>
      <FormBanner message={form.formError} />
      <div className={styles.fg}>
        <div className={styles.full}>
          <Field
            error={errors.code ?? (isCodeTaken ? errorsCopy.duplicate : undefined)}
            label={fieldsCopy.code}
            required
          >
            <Input
              dir="ltr"
              placeholder={fieldsCopy.codePlaceholder}
              value={values.code}
              onChange={(event) => {
                setCodeTaken(false);
                setValue('code', event.target.value);
              }}
            />
          </Field>
        </div>
        <div className={styles.full}>
          <Field label={fieldsCopy.scope}>
            <Select
              value={values.scope}
              onChange={(event) =>
                setValue('scope', event.target.value as CouponFormValues['scope'])
              }
            >
              {COUPON_SCOPES.map((scope) => (
                <option key={scope} value={scope}>
                  {couponsCopy.scopeOptions[scope]}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <CouponTargets
          bookIds={values.bookIds}
          categoryIds={values.categoryIds}
          onBooksChange={(ids) => setValue('bookIds', ids)}
          onCategoriesChange={(ids) => setValue('categoryIds', ids)}
        />
        <Field label={fieldsCopy.type}>
          <Select
            value={values.discountType}
            onChange={(event) =>
              setValue('discountType', event.target.value as CouponFormValues['discountType'])
            }
          >
            {COUPON_DISCOUNT_TYPES.map((type) => (
              <option key={type} value={type}>
                {couponsCopy.typeOptions[type]}
              </option>
            ))}
          </Select>
        </Field>
        <Field error={errors.discountValue} label={fieldsCopy.value} required>
          <Input
            inputMode="decimal"
            value={values.discountValue}
            onChange={(event) => setValue('discountValue', event.target.value)}
          />
        </Field>
        {isPercent ? (
          <Field error={errors.maxDiscountAmount} label={fieldsCopy.maxDiscount}>
            <Input
              inputMode="decimal"
              value={values.maxDiscountAmount}
              onChange={(event) => setValue('maxDiscountAmount', event.target.value)}
            />
          </Field>
        ) : null}
        <Field error={errors.minOrderAmount} label={fieldsCopy.minOrder}>
          <Input
            inputMode="decimal"
            value={values.minOrderAmount}
            onChange={(event) => setValue('minOrderAmount', event.target.value)}
          />
        </Field>
        <Field error={errors.maxUsesTotal} label={fieldsCopy.maxTotal}>
          <Input
            inputMode="numeric"
            value={values.maxUsesTotal}
            onChange={(event) => setValue('maxUsesTotal', event.target.value)}
          />
        </Field>
        <Field error={errors.maxUsesPerUser} label={fieldsCopy.maxPerUser}>
          <Input
            inputMode="numeric"
            value={values.maxUsesPerUser}
            onChange={(event) => setValue('maxUsesPerUser', event.target.value)}
          />
        </Field>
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
      </div>
      {editing ? (
        <label className={styles.trow}>
          <span>
            <b>{couponsCopy.isActive}</b>
            <small className={styles.hint}>{couponsCopy.isActiveHint}</small>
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
            <dt>{couponsCopy.stats.orders}</dt>
            <dd>{formatNumber(details.ordersCount)}</dd>
          </div>
          <div>
            <dt>{couponsCopy.stats.totalDiscount}</dt>
            <dd>{formatMoney(details.totalDiscount)}</dd>
          </div>
          <div>
            <dt>{couponsCopy.stats.remaining}</dt>
            <dd>
              {details.remainingUses === null || details.remainingUses === undefined
                ? copy.dash
                : formatNumber(details.remainingUses)}
            </dd>
          </div>
        </dl>
      ) : null}
      <div className={styles.cardActions}>
        <button className={styles.addButton} disabled={form.isSubmitting} type="submit">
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

function EditingCoupon(props: CouponFormProps & { editing: AdminCoupon }) {
  const { editing } = props;
  const load = useLoad(() => getAdminCoupon(editing.id));

  if (load.error) {
    return (
      <div className={styles.pan}>
        <p className={styles.error} role="alert">
          {errorsCopy.loadFailed}
        </p>
        <Button onClick={load.reload} variant="outline">
          {copy.retry}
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

  return <CouponFormBody {...props} details={load.data} />;
}

// The side card of design/AdmCoupons.dc.html (كوبون جديد). Editing reads the details first: the PUT needs their
// rowVersion, and the card shows the stats. The caller gives the card a key, so a new row starts a new form.
export function CouponForm(props: CouponFormProps) {
  if (props.editing) return <EditingCoupon {...props} editing={props.editing} />;

  return <CouponFormBody {...props} />;
}
