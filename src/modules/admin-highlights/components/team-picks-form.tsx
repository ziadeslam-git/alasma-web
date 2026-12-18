'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { BookOptionPicker } from '@/modules/admin-books';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Icon } from '@/shared/ui/icon';

import { saveTeamPicks } from '../api/highlights-api';
import styles from './admin-highlights.module.css';

const copy = messages.admin.highlights.teamPicks;
// The backend limit of PUT /admin/highlights/team-picks.
export const MAX_TEAM_PICKS = 12;

type Pick = { id: number; title: string };

export type TeamPicksFormProps = {
  savedIds: readonly number[];
  titles: ReadonlyMap<number, string>;
};

// The books of the home page "اختيارات فريق الأسمى" section, in the order the owner arranges them.
export function TeamPicksForm({ savedIds, titles }: TeamPicksFormProps) {
  const [picks, setPicks] = useState<readonly Pick[]>(
    savedIds.map((id) => ({ id, title: titles.get(id) ?? `#${String(id)}` })),
  );
  const [message, setMessage] = useState<{ isError: boolean; text: string } | null>(null);
  const [isBusy, setBusy] = useState(false);

  function add(bookId: string, title: string) {
    const id = Number(bookId);

    if (!bookId || picks.some((pick) => pick.id === id)) return;
    if (picks.length >= MAX_TEAM_PICKS) return setMessage({ isError: true, text: copy.full });

    setMessage(null);
    setPicks([...picks, { id, title }]);
  }

  function move(index: number, step: -1 | 1) {
    const next = [...picks];
    const [item] = next.splice(index, 1);

    if (!item) return;
    next.splice(index + step, 0, item);
    setPicks(next);
  }

  async function save() {
    setBusy(true);
    setMessage(null);

    try {
      await saveTeamPicks(picks.map((pick) => pick.id));
      setMessage({ isError: false, text: copy.saved });
    } catch (cause) {
      setMessage({ isError: true, text: getAdminErrorMessage(mapApiError(cause).messageKey) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label={copy.title} className={styles.panel}>
      <h2>{copy.title}</h2>
      <p className={styles.hint}>{copy.hint}</p>
      {picks.length === 0 ? (
        <p className={styles.hint}>{copy.empty}</p>
      ) : (
        <ol className={styles.pickList}>
          {picks.map((pick, index) => (
            <li className={styles.pickItem} key={pick.id}>
              <span className={styles.pickName}>{pick.title}</span>
              <button
                aria-label={`${copy.moveUp}: ${pick.title}`}
                className={styles.iconButton}
                disabled={isBusy || index === 0}
                type="button"
                onClick={() => move(index, -1)}
              >
                <Icon name="up" size="sm" />
              </button>
              <button
                aria-label={`${copy.moveDown}: ${pick.title}`}
                className={styles.iconButton}
                disabled={isBusy || index === picks.length - 1}
                type="button"
                onClick={() => move(index, 1)}
              >
                <Icon name="down" size="sm" />
              </button>
              <button
                aria-label={`${copy.remove}: ${pick.title}`}
                className={styles.iconButton}
                disabled={isBusy}
                type="button"
                onClick={() => setPicks(picks.filter((item) => item.id !== pick.id))}
              >
                <Icon name="trash" size="sm" />
              </button>
            </li>
          ))}
        </ol>
      )}
      <Field label={copy.addLabel}>
        <BookOptionPicker emptyLabel={messages.admin.highlights.noBook} value="" onChange={add} />
      </Field>
      {message ? (
        <p
          className={message.isError ? styles.error : styles.done}
          role={message.isError ? 'alert' : 'status'}
        >
          {message.text}
        </p>
      ) : null}
      <div className={styles.actions}>
        <Button disabled={isBusy} onClick={() => void save()} type="button">
          {copy.save}
        </Button>
      </div>
    </section>
  );
}
