import type { PackageDetails, SavePackageBody } from '../api/packages-api';

export type PackageFormValues = {
  authorBoxText: string;
  authorBoxTitle: string;
  badgeText: string;
  ctaText: string;
  durationText: string;
  intro: string;
  isActive: boolean;
  price: string;
  priceNote: string;
  sectionId: string;
  title: string;
};

export const EMPTY_PACKAGE_FORM: PackageFormValues = {
  authorBoxText: '',
  authorBoxTitle: '',
  badgeText: '',
  ctaText: '',
  durationText: '',
  intro: '',
  isActive: false,
  price: '',
  priceNote: '',
  sectionId: '',
  title: '',
};

export function toFormValues(pack: PackageDetails): PackageFormValues {
  return {
    authorBoxText: pack.authorBoxText,
    authorBoxTitle: pack.authorBoxTitle,
    badgeText: pack.badgeText ?? '',
    ctaText: pack.ctaText,
    durationText: pack.durationText,
    intro: pack.intro,
    isActive: pack.isActive,
    price: pack.price === null ? '' : String(pack.price),
    priceNote: pack.priceNote ?? '',
    sectionId: String(pack.sectionId),
    title: pack.title,
  };
}

// The texts the API requires, and the longest it takes for every text (PackageLimits in the backend).
const requiredTexts = [
  'title',
  'intro',
  'durationText',
  'authorBoxTitle',
  'authorBoxText',
  'ctaText',
] as const;
export const PACKAGE_TEXT_MAX = {
  authorBoxText: 1000,
  authorBoxTitle: 200,
  badgeText: 100,
  ctaText: 100,
  durationText: 100,
  intro: 1000,
  priceNote: 200,
  title: 200,
} as const;
export type PackageTextField = keyof typeof PACKAGE_TEXT_MAX;

export type FormErrors = Partial<
  Record<'price' | 'priceOrNote' | 'section', true> &
    Record<PackageTextField, 'required' | 'tooLong'>
>;

// The price is only parsed, never computed. An empty price is sent as null so the page shows the note instead.
export function parsePrice(text: string): number | null | 'invalid' {
  const trimmed = text.trim();

  if (trimmed === '') return null;

  const value = Number(trimmed);

  return Number.isFinite(value) && value >= 0 ? value : 'invalid';
}

export function validatePackage(values: PackageFormValues): FormErrors {
  const errors: FormErrors = {};
  const price = parsePrice(values.price);

  for (const field of Object.keys(PACKAGE_TEXT_MAX) as PackageTextField[])
    if (values[field].trim().length > PACKAGE_TEXT_MAX[field]) errors[field] = 'tooLong';
  for (const field of requiredTexts) if (!values[field].trim()) errors[field] = 'required';
  if (!values.sectionId) errors.section = true;
  if (price === 'invalid') errors.price = true;
  else if (price === null && !values.priceNote.trim()) errors.priceOrNote = true;

  return errors;
}

export function toRequest(values: PackageFormValues): SavePackageBody {
  const price = parsePrice(values.price);

  return {
    authorBoxText: values.authorBoxText.trim(),
    authorBoxTitle: values.authorBoxTitle.trim(),
    badgeText: values.badgeText.trim() || null,
    ctaText: values.ctaText.trim(),
    durationText: values.durationText.trim(),
    intro: values.intro.trim(),
    isActive: values.isActive,
    price: price === 'invalid' ? null : price,
    priceNote: values.priceNote.trim() || null,
    sectionId: Number(values.sectionId),
    title: values.title.trim(),
  };
}
