import { describe, expect, it } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { ApiError } from '@/shared/lib/api';

import { printFailureMessage } from './print-actions';

const printCopy = messages.admin.orderDetails.printMenu;

function apiError(status: number, code?: string): ApiError {
  return new ApiError({ code, kind: 'problem', status });
}

describe('printFailureMessage', () => {
  it('gives the generic text for an error that is not the API', () => {
    expect(printFailureMessage(new Error('x'))).toBe(printCopy.failed);
  });

  it('reads a 404 without a code as the closed print flag', () => {
    expect(printFailureMessage(apiError(404))).toBe(printCopy.unavailable);
  });

  it('keeps the API message for a missing order', () => {
    expect(printFailureMessage(apiError(404, 'order_not_found'))).not.toBe(printCopy.unavailable);
  });
});
