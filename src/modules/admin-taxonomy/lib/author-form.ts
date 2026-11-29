import type { AdminAuthorDetails, AuthorUpdateBody } from '../api/authors-api';

export type AuthorFormValues = {
  fullBio: string;
  hasPage: boolean;
  isHouseAuthor: boolean;
  name: string;
  shortBio: string;
  socialLinks: string;
  userId: string;
};

export const EMPTY_AUTHOR_VALUES: AuthorFormValues = {
  fullBio: '',
  hasPage: true,
  isHouseAuthor: false,
  name: '',
  shortBio: '',
  socialLinks: '',
  userId: '',
};

export const NAME_MAX = 200;

export function toAuthorValues(author: AdminAuthorDetails): AuthorFormValues {
  return {
    fullBio: author.fullBio ?? '',
    hasPage: author.hasPage,
    isHouseAuthor: author.isHouseAuthor,
    name: author.name,
    shortBio: author.shortBio ?? '',
    socialLinks: author.socialLinks ?? '',
    userId: author.userId === null || author.userId === undefined ? '' : String(author.userId),
  };
}

// '' -> null (the API stores "no value" as null).
function orNull(value: string): string | null {
  const text = value.trim();

  return text === '' ? null : text;
}

export function parseUserId(text: string): number | null {
  return /^[1-9]\d*$/.test(text.trim()) ? Number(text.trim()) : null;
}

// The JSON of POST / PUT. On an edit, an emptied account box on an author that had one is an explicit unlink.
export function toAuthorBody(
  values: AuthorFormValues,
  previousUserId: number | null,
): AuthorUpdateBody {
  const userId = parseUserId(values.userId);

  return {
    fullBio: orNull(values.fullBio),
    hasPage: values.hasPage,
    isHouseAuthor: values.isHouseAuthor,
    name: values.name.trim(),
    shortBio: orNull(values.shortBio),
    socialLinks: orNull(values.socialLinks),
    unlinkUser: userId === null && previousUserId !== null,
    userId,
  };
}
