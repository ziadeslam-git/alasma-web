// The backend limits for a static page (UpdatePageRequest): the title is required, at most 200 characters and may not
// contain angle brackets; the body is at most 200000 characters. The screen checks the same before it sends.
export const TITLE_MAX = 200;
export const BODY_MAX = 200_000;

const ANGLE_BRACKETS = /[<>]/;

export type TitleProblem = 'required' | 'tooLong' | 'brackets' | null;

export function checkTitle(title: string): TitleProblem {
  if (title.trim() === '') return 'required';

  if (title.length > TITLE_MAX) return 'tooLong';

  if (ANGLE_BRACKETS.test(title)) return 'brackets';

  return null;
}

export function isBodyTooLong(body: string): boolean {
  return body.length > BODY_MAX;
}

// The notice after a save: true when the stored text is not the text that was sent.
export function differsFromSent(
  sent: { body: string; title: string },
  stored: { body: string; title: string },
): boolean {
  return sent.body !== stored.body || sent.title !== stored.title;
}
