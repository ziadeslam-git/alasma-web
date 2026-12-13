import { describe, expect, it } from 'vitest';

import { toStatusSteps } from './status-steps';

describe('order status line', () => {
  it('has the payment points for a transfer and skips them for cash on delivery', () => {
    expect(toStatusSteps('Preparing', 'ManualTransfer')).toMatchObject({ current: 3 });
    expect(toStatusSteps('Preparing', 'CashOnDelivery')).toMatchObject({ current: 1 });
  });

  it('keeps the point a cash order is waiting on, and has none for a cancelled one', () => {
    expect(toStatusSteps('PendingPayment', 'CashOnDelivery').current).toBe(0);
    expect(toStatusSteps('Cancelled', 'CashOnDelivery').current).toBe(-1);
  });
});
