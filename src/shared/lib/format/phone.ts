// PhoneNumberNormalizer of the API: an Egyptian mobile (01 + 9 digits, or +20 / 0020 in front), spaces and dashes ignored.
const egyptianMobile = /^(?:0|\+20|0020)1\d{9}$/;

// Arabic-Indic (U+0660) and Persian (U+06F0) digits, written as codes: no Arabic text in code.
const EASTERN_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/g;

// An Arabic keyboard types these digits; the API takes Latin ones only.
export function toLatinDigits(value: string): string {
  return value.replace(EASTERN_DIGITS, (digit) => String(digit.charCodeAt(0) & 0xf));
}

export function isEgyptianMobile(value: string): boolean {
  return egyptianMobile.test(toLatinDigits(value).replace(/[\s-]/g, ''));
}
