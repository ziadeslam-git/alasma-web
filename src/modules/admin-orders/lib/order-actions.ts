// The buttons of the order page come from `allowedActions` of GET /admin/orders/{id}, never from a status check in the
// browser. The backend sends exactly confirm, prepare, ship, deliver and cancel (AdminOrderTransitionPolicy); the
// contract only says string[], so names are still compared by letters only. Editing the shipment has no token: the
// API allows it while the order is Shipped.
export type OrderAction = 'cancel' | 'confirm' | 'deliver' | 'prepare' | 'ship';

const ACTION_BY_NAME: Record<string, OrderAction> = {
  cancel: 'cancel',
  confirm: 'confirm',
  deliver: 'deliver',
  prepare: 'prepare',
  ship: 'ship',
};

const normalize = (name: string) => name.toLowerCase().replace(/[^a-z]/g, '');

export function toAllowedActions(names: readonly string[]): ReadonlySet<OrderAction> {
  const actions = new Set<OrderAction>();

  for (const name of names) {
    const action = ACTION_BY_NAME[normalize(name)];

    if (action) actions.add(action);
  }

  return actions;
}

// Order of the lifecycle buttons in the status panel: the first one present is the primary (dark) button.
export const TRANSITION_ORDER = ['confirm', 'prepare', 'ship', 'deliver'] as const;

export type TransitionAction = (typeof TRANSITION_ORDER)[number];
