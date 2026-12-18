export type SectionChoice = { isVisible: boolean; key: string };

// One step up or down in the list; the list is returned as it was when the step would leave it.
export function moveSection<T extends SectionChoice>(
  list: readonly T[],
  key: string,
  step: -1 | 1,
): T[] {
  const index = list.findIndex((item) => item.key === key);
  const target = index + step;
  const next = [...list];
  const moved = next[index];
  const other = next[target];

  if (index === -1 || moved === undefined || other === undefined) return next;

  next[index] = other;
  next[target] = moved;

  return next;
}

// Drop `key` where `targetKey` is.
export function moveSectionTo<T extends SectionChoice>(
  list: readonly T[],
  key: string,
  targetKey: string,
): T[] {
  const from = list.findIndex((item) => item.key === key);
  const to = list.findIndex((item) => item.key === targetKey);
  const moved = list[from];

  if (from === -1 || to === -1 || from === to || moved === undefined) return [...list];

  const next = list.filter((item) => item.key !== key);

  next.splice(to, 0, moved);

  return next;
}

export function toggleSection<T extends SectionChoice>(list: readonly T[], key: string): T[] {
  return list.map((item) => (item.key === key ? { ...item, isVisible: !item.isVisible } : item));
}
