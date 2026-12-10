import { ROLES } from '@/shared/config/admin-permissions';

export type Actor = { id: number; roles: readonly string[] };
export type Target = { id: number; role: string | null };

// The roles the owner may hand out or take away; Developer and SuperAdmin accounts are never changed from here.
export const ASSIGNABLE_ROLES = [ROLES.customer, ROLES.admin] as const;
// The accounts of the team page: everyone who works in the dashboard. The first one is the page's default view.
export const TEAM_ROLES = [ROLES.admin, ROLES.superAdmin, ROLES.developer] as const;
// Answers that mean the call was understood and refused: the dialog closes and a toast says why (the list is read
// again). Anything else (a network or server failure) keeps the dialog open so the owner can try again.
export const REFUSED_KINDS = ['forbidden', 'business', 'conflict', 'not_found'];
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

// Taking the admin role away (the account becomes a customer): the same rule as any role change, for an Admin account.
export function canRemoveAdmin(actor: Actor, target: Target): boolean {
  return target.role === ROLES.admin && canChangeRole(actor, target);
}

export const MESSAGE_SUBJECT_MAX = 120;
export const MESSAGE_BODY_MAX = 2000;

// Only a customer with a confirmed email can be written to (the API answers 422 users_cannot_message otherwise).
export function canMessage(user: { emailConfirmed: boolean; role: string | null }): boolean {
  return user.role === ROLES.customer && user.emailConfirmed;
}
