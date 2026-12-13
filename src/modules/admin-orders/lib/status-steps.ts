// The points of the status line. A transfer order goes through payment first; cash on delivery does not, unless it is
// still waiting there. A cancelled (or unknown) status is on no point: current is -1.
const PAYMENT_STEPS = ['PendingPayment', 'PaymentReview'];
const DELIVERY_STEPS = ['Confirmed', 'Preparing', 'Shipped', 'Delivered'];
const CASH_ON_DELIVERY = 'CashOnDelivery';

export function toStatusSteps(status: string, paymentMethod: string) {
  const before =
    paymentMethod === CASH_ON_DELIVERY
      ? PAYMENT_STEPS.filter((step) => step === status)
      : PAYMENT_STEPS;
  const steps = [...before, ...DELIVERY_STEPS];

  return { steps, current: steps.indexOf(status) };
}
