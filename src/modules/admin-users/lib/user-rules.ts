import { ROLES } from '@/shared/config/admin-permissions';

export type Actor = { id: number; roles: readonly string[] };
export type Target = { id: number; role: string | null };

// The roles the owner may hand out or take away; Developer and SuperAdmin accounts are never changed from here.
export const ASSIGNABLE_ROLES = [ROLES.customer, ROLES.admin] as const;
export const ROLE_FILTERS = [
  ROLES.customer,
  ROLES.admin,
  ROLES.superAdmin,
  ROLES.developer,
] as const;

// Hiding a button is not security: the API refuses the same cases with 403 users_cannot_disable and the screens
// handle that too. These rules only keep the button away from a call that is certain to fail.
export function canToggleStatus(actor: Actor, target: Target): boolean {
  if (actor.id === target.id) return false;
  if (target.role === ROLES.developer || target.role === ROLES.superAdmin) return false;

  return true;
}

// The owner (SuperAdmin) changes Customer and Admin accounts only, never their own.
export function canChangeRole(actor: Actor, target: Target): boolean {
  if (!actor.roles.includes(ROLES.superAdmin)) return false;
  if (actor.id === target.id) return false;

  return ASSIGNABLE_ROLES.some((role) => role === target.role);
}

export const MESSAGE_SUBJECT_MAX = 120;
export const MESSAGE_BODY_MAX = 2000;

// Only a customer with a confirmed email can be written to (the API answers 422 users_cannot_message otherwise).
export function canMessage(user: { emailConfirmed: boolean; role: string | null }): boolean {
  return user.role === ROLES.customer && user.emailConfirmed;
}
