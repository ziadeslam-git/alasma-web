import type { AdminAuthorDetails, AuthorUpdateBody } from '../api/authors-api';
import { toSocialJson, toSocialValues, type SocialValues } from './social-links';

export type AuthorFormValues = SocialValues & {
  fullBio: string;
  hasPage: boolean;
  isHouseAuthor: boolean;
  name: string;
  shortBio: string;
  userId: string;
};

export const EMPTY_AUTHOR_VALUES: AuthorFormValues = {
  ...toSocialValues(''),
  fullBio: '',
  hasPage: true,
  isHouseAuthor: true,
  name: '',
  shortBio: '',
  userId: '',
};

export const NAME_MAX = 200;
export const SHORT_BIO_MAX = 500;
export const FULL_BIO_MAX = 20000;

export function toAuthorValues(author: AdminAuthorDetails): AuthorFormValues {
  return {
    ...toSocialValues(author.socialLinks ?? ''),
    fullBio: author.fullBio ?? '',
    hasPage: author.hasPage,
    isHouseAuthor: author.isHouseAuthor,
    name: author.name,
    shortBio: author.shortBio ?? '',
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
  previousLinks = '',
): AuthorUpdateBody {
  const userId = parseUserId(values.userId);

  return {
    fullBio: orNull(values.fullBio),
    hasPage: values.hasPage,
    isHouseAuthor: values.isHouseAuthor,
    name: values.name.trim(),
    shortBio: orNull(values.shortBio),
    socialLinks: toSocialJson(previousLinks, values),
    unlinkUser: userId === null && previousUserId !== null,
    userId,
  };
}
