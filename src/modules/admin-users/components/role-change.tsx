'use client';

import { useState } from 'react';

import messages from '@/i18n/messages/ar.json';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import { Button } from '@/shared/ui/button';
import { Field } from '@/shared/ui/field';
import { Select } from '@/shared/ui/input';
import { useToast } from '@/shared/ui/toast';

import { changeUserRole } from '../api/users-api';
import { ASSIGNABLE_ROLES } from '../lib/user-rules';
import styles from './users.module.css';

const copy = messages.admin.usersPage;
const roles: Record<string, string> = messages.admin.roles;

// Customer <-> Admin for the owner. The API answers 403 users_role_change_forbidden, 422 users_role_unavailable and
// 409 users_concurrency_conflict; each one has its own Arabic text and none of them closes the panel.
export function RoleChange({
  currentRole,
  onChanged,
  userId,
}: {
  currentRole: string | null;
  onChanged: () => void;
  userId: number;
}) {
  const { show } = useToast();
  const [role, setRole] = useState(currentRole ?? '');
  const [message, setMessage] = useState<string | null>(null);
  const [isSaving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    setMessage(null);

    try {
      await changeUserRole(userId, role);
      show(copy.roleChanged, { closeLabel: messages.admin.toastClose, kind: 'success' });
      onChanged();
    } catch (cause) {
      setMessage(getAdminErrorMessage(mapApiError(cause).messageKey));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.roleChange}>
      <Field label={copy.roleLabel}>
        <Select value={role} onChange={(event) => setRole(event.target.value)}>
          {ASSIGNABLE_ROLES.map((value) => (
            <option key={value} value={value}>
              {roles[value]}
            </option>
          ))}
        </Select>
      </Field>
      <Button disabled={role === currentRole} loading={isSaving} onClick={() => void save()}>
        {copy.roleSave}
      </Button>
      {message ? (
        <p className={styles.formError} role="alert">
          {message}
        </p>
      ) : null}
    </div>
  );
}
