'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';

import messages from '@/i18n/messages/ar.json';
import { Button } from '@/shared/ui/button';

import {
  getHighlights,
  getHighlightTitles,
  getTeamPickTitles,
  type AdminHighlights,
} from '../api/highlights-api';
import styles from './admin-highlights.module.css';
import { HighlightForm } from './highlight-form';
import { TeamPicksForm } from './team-picks-form';

const copy = messages.admin.highlights;

// "ترشيحات الرئيسية": the owner chooses the book of the month and the editor's pick.
export function AdminHighlightsPage({ subNav }: { subNav?: ReactNode }) {
  const [data, setData] = useState<AdminHighlights | null>(null);
  const [titles, setTitles] = useState<Awaited<ReturnType<typeof getHighlightTitles>>>({});
  const [teamTitles, setTeamTitles] = useState<ReadonlyMap<number, string>>(new Map());
  const [hasFailed, setFailed] = useState(false);

  const load = useCallback(() => {
    // A missing title only leaves the picker on its first line, so it never blocks the page.
    Promise.all([
      getHighlights(),
      getHighlightTitles().catch(() => ({})),
      getTeamPickTitles().catch(() => new Map<number, string>()),
    ])
      .then(([result, names, picked]) => {
        setTitles(names);
        setTeamTitles(picked);
        setData(result);
        setFailed(false);
      })
      .catch(() => setFailed(true));
  }, []);

  useEffect(load, [load]);

  return (
    <div className={styles.page}>
      {subNav}
      <header>
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </header>
      {data ? (
        <div className={styles.grid}>
          <HighlightForm
            bookTitle={titles['book-of-the-month']}
            saved={data.bookOfTheMonth}
            slot="book-of-the-month"
          />
          <HighlightForm
            bookTitle={titles['editors-pick']}
            saved={data.editorsPick}
            slot="editors-pick"
          />
          <TeamPicksForm savedIds={data.teamPicks ?? []} titles={teamTitles} />
        </div>
      ) : hasFailed ? (
        <div role="alert">
          <p>{copy.loadFailed}</p>
          <Button onClick={load} variant="outline">
            {messages.admin.table.retry}
          </Button>
        </div>
      ) : (
        <p role="status">{copy.loading}</p>
      )}
    </div>
  );
}
