import messages from '@/i18n/messages/ar.json';

import type { PaymentMethodInfo } from '../api/settings-api';
import { checkValue, readSubFields, SETTING_KEYS, subFieldsOf } from '../lib/setting-rules';
import styles from './settings.module.css';

const copy = messages.admin.settings;
const subFieldLabels: Record<string, string> = copy.subFields;
const methodNames: Record<string, string> = copy.preview.methods;

type CustomerPreviewProps = {
  // The payment methods open to customers right now; null while loading or when the call failed.
  methods: PaymentMethodInfo[] | null;
  // The value on screen (the draft when there is one) of the setting this card previews.
  settingKey: string;
  value: string;
};

function CurrentMethods({ methods }: { methods: PaymentMethodInfo[] }) {
  return (
    <div className={styles.previewCurrent}>
      <h3>{copy.preview.currentTitle}</h3>
      {methods.length === 0 ? (
        <p className={styles.previewHidden}>{copy.preview.noMethods}</p>
      ) : (
        <ul className={styles.previewList}>
          {methods.map((entry) => (
            <li key={entry.method} className={styles.previewRow}>
              <span className={styles.previewValue}>
                {methodNames[entry.method] ?? entry.method}
              </span>
              {entry.details ? (
                <span className={styles.previewName}>
                  {copy.preview.expires.replace('{hours}', String(entry.details.expiresInHours))}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// "What the customer will see": the transfer numbers and the contact boxes as the customer pages show them. It follows
// what is typed; a box left empty is not shown to the customer.
export function CustomerPreview({ methods, settingKey, value }: CustomerPreviewProps) {
  // Shown as typed, even while a box has an issue.
  const values = readSubFields(settingKey, checkValue(settingKey, value).value);

  return (
    <aside aria-label={copy.preview.title} className={styles.pan}>
      <h2 className={styles.previewTitle}>{copy.preview.title}</h2>
      <p className={styles.previewNote}>{copy.preview.note}</p>
      <ul className={styles.previewList}>
        {subFieldsOf(settingKey).map((name) => {
          const text = values[name] ?? '';

          return (
            <li key={name} className={styles.previewRow}>
              <span className={styles.previewName}>{subFieldLabels[name] ?? name}</span>
              {text === '' ? (
                <span className={styles.previewHidden}>{copy.preview.hidden}</span>
              ) : (
                <span className={styles.previewValue} dir="ltr">
                  {text}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {settingKey === SETTING_KEYS.transferNumbers && methods ? (
        <CurrentMethods methods={methods} />
      ) : null}
    </aside>
  );
}
