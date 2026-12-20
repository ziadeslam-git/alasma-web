import { describe, expect, it } from 'vitest';

import messages from '@/i18n/messages/ar.json';
import { ApiError } from '@/shared/lib/api';

import { documentFileName, printFailureMessage } from './print-actions';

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

describe('documentFileName', () => {
  it('names the invoice, the label and each receipt after the order', () => {
    expect(documentFileName({ kind: 'invoice' }, 'AS-1')).toBe('invoice-AS-1.pdf');
    expect(documentFileName({ kind: 'shippingLabel' }, 'AS-1')).toBe('shipping-label-AS-1.pdf');
    expect(documentFileName({ kind: 'receipt', paymentId: 'p', position: 2 }, 'AS-1')).toBe(
      'receipt-AS-1-2.pdf',
    );
  });
});
