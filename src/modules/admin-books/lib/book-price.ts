const MAX_PERCENT = 100;
const NUMBER_PATTERN = /^\d+([.,]\d{1,2})?$/;

function parse(text: string): number | null {
  const trimmed = text.trim();

  if (!NUMBER_PATTERN.test(trimmed)) return null;

  return Number(trimmed.replace(',', '.'));
}

// The price box: a number from 0 up, at most two decimals (the backend rounds money to 2). null = not valid.
export function parsePrice(text: string): number | null {
  return parse(text);
}

// The discount box: a number from 0 to 100. null = not valid.
export function parseDiscount(text: string): number | null {
  const value = parse(text);

  return value !== null && value <= MAX_PERCENT ? value : null;
}
