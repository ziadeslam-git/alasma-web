// Move `id` to the place of `targetId` (drag and drop).
export function moveTo(ids: number[], id: number, targetId: number): number[] {
  const from = ids.indexOf(id);
  const to = ids.indexOf(targetId);

  if (from === -1 || to === -1 || from === to) return ids;

  const next = ids.filter((value) => value !== id);

  next.splice(to, 0, id);

  return next;
}

// Move `id` one place earlier (-1) or later (1): the keyboard and button alternative to dragging.
export function shift(ids: number[], id: number, step: -1 | 1): number[] {
  const from = ids.indexOf(id);
  const to = from + step;

  if (from === -1 || to < 0 || to >= ids.length) return ids;

  const next = [...ids];
  const [moved] = next.splice(from, 1);

  if (moved !== undefined) next.splice(to, 0, moved);

  return next;
}
