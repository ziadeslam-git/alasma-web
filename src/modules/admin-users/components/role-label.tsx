import messages from '@/i18n/messages/ar.json';

const roles: Record<string, string> = messages.admin.roles;

// The Arabic name of a role; an unknown or missing role is shown as a dash, never as the raw API name.
export function RoleLabel({ role }: { role: string | null }) {
  return <span>{(role && roles[role]) || '—'}</span>;
}
