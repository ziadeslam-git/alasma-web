export type NameParts = { firstName: string; lastName: string };

// The two name boxes of the profile form. The API keeps firstName and lastName beside fullName; an older account has
// only fullName, so its first word goes to the first box and the rest to the last (the owner can fix it before saving).
export function toNameParts(user: {
  firstName?: string | null;
  fullName: string;
  lastName?: string | null;
}): NameParts {
  const first = user.firstName?.trim() ?? '';
  const last = user.lastName?.trim() ?? '';

  if (first !== '' || last !== '') return { firstName: first, lastName: last };

  const [head = '', ...rest] = user.fullName.trim().split(/\s+/);

  return { firstName: head, lastName: rest.join(' ') };
}

// The `name` the PUT still requires: the two boxes joined by one space.
export function joinName(parts: NameParts): string {
  return [parts.firstName.trim(), parts.lastName.trim()].filter(Boolean).join(' ');
}
