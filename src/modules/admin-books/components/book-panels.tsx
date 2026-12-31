'use client';

import messages from '@/i18n/messages/ar.json';
import { Field } from '@/shared/ui/field';
import { Icon } from '@/shared/ui/icon';
import { Input, Select, Textarea } from '@/shared/ui/input';

import type { BookOptions } from '../hooks/use-book-options';
import { BOOK_COVER_TYPES, BOOK_LANGUAGES, type BookFormValues } from '../lib/book-form';
import styles from './book-form.module.css';
import { CoverDropBox } from './cover-drop-box';

const copy = messages.admin.bookForm;

export type PanelProps = {
  errors: Partial<Record<keyof BookFormValues, string>>;
  isEdit: boolean;
  onChange: <Key extends keyof BookFormValues>(key: Key, value: BookFormValues[Key]) => void;
  options: BookOptions;
  values: BookFormValues;
};

// design/AdmBookEdit.dc.html, the wide card: "بيانات الكتاب" (.pan + .fg, two columns, description across both).
export function BasicPanel({ errors, onChange, options, values }: PanelProps) {
  const text = (key: keyof BookFormValues) => ({
    onChange: (event: { target: { value: string } }) => onChange(key, event.target.value as never),
    value: values[key] as string,
  });

  return (
    <div className={styles.pan}>
      <h3>{copy.sections.basic}</h3>
      <div className={styles.fg}>
        <Field error={errors.title} label={copy.fields.title} required>
          <Input {...text('title')} />
        </Field>
        {/* The API refuses the same person twice, so the one chosen in a list is closed in the other. */}
        <Field error={errors.authorId} label={copy.fields.author}>
          <Select {...text('authorId')}>
            <option value="">{copy.choose}</option>
            {options.authors.map((item) => (
              <option
                key={item.id}
                disabled={String(item.id) === values.translatorId}
                value={item.id}
              >
                {item.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field error={errors.translatorId} label={copy.fields.translator}>
          <Select {...text('translatorId')}>
            <option value="">{copy.none}</option>
            {options.authors.map((item) => (
              <option key={item.id} disabled={String(item.id) === values.authorId} value={item.id}>
                {item.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field error={errors.publisherId} label={copy.fields.publisher} required>
          <Select {...text('publisherId')}>
            <option value="">{copy.choose}</option>
            {options.publishers.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field error={errors.isbn} label={copy.fields.isbn}>
          <Input {...text('isbn')} dir="ltr" />
        </Field>
        <Field error={errors.internalCode} label={copy.fields.internalCode} required>
          <Input {...text('internalCode')} dir="ltr" />
        </Field>
        <Field error={errors.publishYear} label={copy.fields.publishYear}>
          <Input {...text('publishYear')} inputMode="numeric" />
        </Field>
        <Field error={errors.coverType} label={copy.fields.coverType}>
          <Select {...text('coverType')}>
            {BOOK_COVER_TYPES.map((type) => (
              <option key={type} value={type}>
                {copy.coverTypes[type]}
              </option>
            ))}
          </Select>
        </Field>
        <Field error={errors.pageCount} label={copy.fields.pageCount}>
          <Input {...text('pageCount')} inputMode="numeric" />
        </Field>
        <Field error={errors.language} label={copy.fields.language}>
          <Select {...text('language')}>
            {BOOK_LANGUAGES.map((language) => (
              <option key={language} value={language}>
                {copy.languages[language]}
              </option>
            ))}
          </Select>
        </Field>
        <div className={styles.full}>
          <Field error={errors.description} label={copy.fields.description}>
            <Textarea {...text('description')} style={{ height: 140 }} />
          </Field>
        </div>
      </div>
      <div className={styles.note}>
        <Icon name="help" size="sm" />
        <span>{copy.slugNote}</span>
      </div>
    </div>
  );
}

export type SidePanelsProps = PanelProps & {
  coverUrl?: string;
  onCover: (file: File) => void;
};

function Switch({
  checked,
  onChange,
  title,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  title: string;
}) {
  return (
    <span className={styles.sw}>
      <input
        aria-label={title}
        checked={checked}
        type="checkbox"
        onChange={(event) => onChange(event.target.checked)}
      />
      <i />
    </span>
  );
}

// The narrow column of the CREATE page: cover, price, stock, publish (POST sends them all). The edit page uses
// EditSidePanels, where price and status are their own operations.
export function SidePanels({
  coverUrl,
  errors,
  onChange,
  onCover,
  options,
  values,
}: SidePanelsProps) {
  const field = (key: keyof BookFormValues) => ({
    onChange: (event: { target: { value: string } }) => onChange(key, event.target.value as never),
    value: values[key] as string,
  });

  return (
    <div className={styles.side}>
      <div className={styles.pan}>
        <h3>{copy.sections.cover}</h3>
        <CoverDropBox currentUrl={coverUrl} onPick={onCover} />
      </div>
      <div className={`${styles.pan} ${styles.panT0}`}>
        <h3>{copy.sections.pricing}</h3>
        <div className={styles.fg}>
          <Field error={errors.price} label={copy.fields.price}>
            <Input {...field('price')} inputMode="decimal" />
          </Field>
          <Field error={errors.discountPercent} label={copy.fields.discount}>
            <Input {...field('discountPercent')} inputMode="decimal" />
          </Field>
        </div>
      </div>
      <div className={`${styles.pan} ${styles.panT0}`}>
        <h3>{copy.sections.stock}</h3>
        <div className={styles.fg}>
          <Field error={errors.initialStock} label={copy.fields.quantity}>
            <Input {...field('initialStock')} inputMode="numeric" />
          </Field>
          <Field error={errors.lowStockThreshold} label={copy.fields.lowStock}>
            <Input
              inputMode="numeric"
              value={values.lowStockThreshold}
              onChange={(event) => onChange('lowStockThreshold', event.target.value)}
            />
          </Field>
        </div>
      </div>
      <div className={`${styles.pan} ${styles.panT0}`}>
        <h3>{copy.sections.publish}</h3>
        <div className={styles.trow}>
          <div>
            <b>{copy.fields.published}</b>
            <span className={styles.d} />
          </div>
          <Switch
            checked={values.status === 'Published'}
            title={copy.fields.published}
            onChange={(next) => onChange('status', next ? 'Published' : 'Draft')}
          />
        </div>
        <Field error={errors.categoryId} label={copy.fields.category}>
          <Select
            value={values.categoryId}
            onChange={(event) => onChange('categoryId', event.target.value)}
          >
            <option value="">{copy.choose}</option>
            {options.categories.map((item) => (
              <option key={item.id} value={String(item.id)}>
                {item.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>
    </div>
  );
}
