import { isEgyptianMobile } from '@/shared/lib/format';

export type OrderEditFields = {
  addressLine: string;
  city: string;
  landmark: string;
  notes: string;
  phone: string;
  recipientName: string;
};

// The limits of the API (AddressInputRules and UpdateOrderRequestValidator). The API stays the judge.
const requiredWithin = { recipientName: 150, city: 100, addressLine: 300 } as const;
const optionalWithin = { landmark: 200, notes: 1000 } as const;

export function findInvalidOrderFields(fields: OrderEditFields): (keyof OrderEditFields)[] {
  const invalid: (keyof OrderEditFields)[] = [];

  for (const key of ['recipientName', 'city', 'addressLine'] as const) {
    const length = fields[key].trim().length;
    if (length === 0 || length > requiredWithin[key]) invalid.push(key);
  }
  if (!isEgyptianMobile(fields.phone)) invalid.push('phone');
  for (const key of ['landmark', 'notes'] as const)
    if (fields[key].trim().length > optionalWithin[key]) invalid.push(key);

  return invalid;
}
