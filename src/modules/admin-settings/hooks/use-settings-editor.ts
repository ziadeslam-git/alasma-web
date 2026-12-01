'use client';

import { useRef, useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError, type MappedAdminError } from '@/shared/lib/api/admin';
import { keepMineWithFreshVersion } from '@/shared/ui/admin/conflict-dialog';
import { useToast } from '@/shared/ui/toast';

import {
  listAdminSettings,
  listPaymentMethods,
  updateAdminSettings,
  type SettingChange,
  type StoreSettingGroup,
  type StoreSettingItem,
} from '../api/settings-api';
import { labelOfSetting } from '../lib/describe-value';
import {
  checkValue,
  isEdited,
  MAX_SETTINGS_PER_CALL,
  splitIntoBatches,
} from '../lib/setting-rules';
import { useLoad } from './use-load';

const copy = messages.admin.settings;

type Drafts = Record<string, string>;

type SaveOutcome = { failure: MappedAdminError | null; saved: string[]; total: number };

// A 409 does not say which key is stale: the keys still unsaved are compared with the server's fresh copy.
export type ConflictState = { keys: string[]; latest: StoreSettingGroup[] };

function omit(drafts: Drafts, keys: readonly string[]): Drafts {
  const rest = { ...drafts };

  for (const key of keys) delete rest[key];

  return rest;
}

export function useSettingsEditor() {
  const { show } = useToast();
  const load = useLoad(listAdminSettings);
  const methods = useLoad(listPaymentMethods);
  const [fresh, setFresh] = useState<StoreSettingGroup[] | null>(null);
  const [drafts, setDrafts] = useState<Drafts>({});
  const [isSaving, setSaving] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [conflict, setConflict] = useState<ConflictState | null>(null);
  const inFlight = useRef(false);

  const groups = fresh ?? load.data ?? [];
  const items = groups.flatMap((group) => group.items);
  const pendingKeys = Object.keys(drafts);
  const hasInvalid = pendingKeys.some(
    (key) => checkValue(key, drafts[key] as string).issues.length > 0,
  );

  function valueOf(item: StoreSettingItem): string {
    return drafts[item.key] ?? item.value;
  }

  // An edit that brings a setting back to what the server holds is no edit: the draft is dropped.
  function change(item: StoreSettingItem, value: string) {
    setBanner(null);
    setDrafts((current) => {
      if (isEdited(item.key, value, item.value)) return { ...current, [item.key]: value };

      return omit(current, [item.key]);
    });
  }

  function discard() {
    setBanner(null);
    setDrafts({});
  }

  // Sends every pending edit in calls of at most MAX_SETTINGS_PER_CALL keys, with the rowVersions of `source`. A failed
  // call stops the run: what an earlier call saved stays saved and its drafts are dropped, the rest stay on screen.
  async function runSave(source: StoreSettingGroup[]): Promise<SaveOutcome> {
    const versions = new Map(
      source.flatMap((group) => group.items).map((i) => [i.key, i.rowVersion]),
    );
    const changes = pendingKeys.flatMap((key): SettingChange[] => {
      const rowVersion = versions.get(key);

      return rowVersion === undefined
        ? []
        : [{ key, rowVersion, value: checkValue(key, drafts[key] as string).value }];
    });
    const saved: string[] = [];
    let latest = source;
    let failure: MappedAdminError | null = null;

    for (const batch of splitIntoBatches(changes, MAX_SETTINGS_PER_CALL)) {
      try {
        latest = await updateAdminSettings(batch);
        saved.push(...batch.map((entry) => entry.key as string));
      } catch (cause) {
        failure = mapApiError(cause);
        break;
      }
    }

    if (saved.length > 0) {
      setFresh(latest);
      setDrafts((current) => omit(current, saved));
    }

    if (!failure) show(copy.saved, { closeLabel: messages.admin.toastClose, kind: 'success' });

    return { failure, saved, total: changes.length };
  }

  function describeFailure(outcome: SaveOutcome): string {
    const reason = outcome.failure ? getAdminErrorMessage(outcome.failure.messageKey) : '';

    if (outcome.saved.length === 0) return `${copy.saveFailed} ${reason}`;

    const left = pendingKeys
      .filter((key) => !outcome.saved.includes(key))
      .map((key) => labelOfSetting(key, key));

    return `${copy.partial
      .replace('{saved}', String(outcome.saved.length))
      .replace('{total}', String(outcome.total))
      .replace('{keys}', left.join(', '))} ${reason}`;
  }

  async function openConflict(outcome: SaveOutcome) {
    try {
      const latest = await listAdminSettings();

      setConflict({ keys: pendingKeys.filter((key) => !outcome.saved.includes(key)), latest });
    } catch {
      setBanner(describeFailure(outcome));
    }
  }

  async function save() {
    if (inFlight.current || pendingKeys.length === 0 || hasInvalid) return;

    inFlight.current = true;
    setSaving(true);
    setBanner(null);

    try {
      const outcome = await runSave(groups);

      if (outcome.failure?.kind === 'conflict') await openConflict(outcome);
      else if (outcome.failure) setBanner(describeFailure(outcome));
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }

  function loadServerCopy() {
    if (!conflict) return;

    setFresh(conflict.latest);
    setDrafts((current) => omit(current, conflict.keys));
  }

  // "Keep mine" saves the same edits again, with the rowVersions the server holds now. It is a normal save: the rules
  // and a second conflict still apply, and a failure is thrown to the dialog.
  async function keepMine() {
    await keepMineWithFreshVersion(
      async () => ({ groups: await listAdminSettings(), rowVersion: '' }),
      async (_rowVersion, latest) => {
        setFresh(latest.groups);

        const outcome = await runSave(latest.groups);

        if (outcome.failure) throw outcome.failure;
      },
    );
  }

  return {
    banner,
    change,
    conflict,
    discard,
    groups,
    hasInvalid,
    isSaving,
    items,
    keepMine,
    load,
    loadServerCopy,
    methods: methods.data,
    pendingKeys,
    save,
    setConflict,
    valueOf,
  };
}
