import { describe, expect, it } from 'vitest';

import { canChangeRole, canToggleStatus } from './user-rules';

const owner = { id: 1, roles: ['SuperAdmin'] };
const admin = { id: 9, roles: ['Admin'] };

describe('canToggleStatus', () => {
  it('allows a Customer and an Admin account', () => {
    expect(canToggleStatus(owner, { id: 4, role: 'Customer' })).toBe(true);
    expect(canToggleStatus(owner, { id: 5, role: 'Admin' })).toBe(true);
    expect(canToggleStatus(owner, { id: 6, role: null })).toBe(true);
  });

  it('never allows yourself, a Developer or a SuperAdmin', () => {
    expect(canToggleStatus(owner, { id: 1, role: 'SuperAdmin' })).toBe(false);
    expect(canToggleStatus(owner, { id: 2, role: 'Developer' })).toBe(false);
    expect(canToggleStatus(owner, { id: 3, role: 'SuperAdmin' })).toBe(false);
    expect(canToggleStatus(admin, { id: 9, role: 'Admin' })).toBe(false);
  });
});

describe('canChangeRole', () => {
  it('lets the owner change a Customer or an Admin only', () => {
    expect(canChangeRole(owner, { id: 4, role: 'Customer' })).toBe(true);
    expect(canChangeRole(owner, { id: 5, role: 'Admin' })).toBe(true);
    expect(canChangeRole(owner, { id: 2, role: 'Developer' })).toBe(false);
    expect(canChangeRole(owner, { id: 3, role: 'SuperAdmin' })).toBe(false);
    expect(canChangeRole(owner, { id: 7, role: null })).toBe(false);
  });

  it('never lets the owner change their own role, or an Admin change anything', () => {
    expect(canChangeRole(owner, { id: 1, role: 'Admin' })).toBe(false);
    expect(canChangeRole(admin, { id: 4, role: 'Customer' })).toBe(false);
  });
});
