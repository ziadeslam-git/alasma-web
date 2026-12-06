import { describe, expect, it } from 'vitest';

import { dynamic as accountDynamic, metadata as accountLayout } from './layout';
import { dynamic as checkoutDynamic } from '../(site)/checkout/layout';
import { dynamic as cartDynamic } from '../(site)/cart/page';
import { metadata as account } from './account/page';
import { metadata as addresses } from './account/addresses/page';
import { metadata as orders } from './account/orders/page';
import { metadata as profile } from './account/profile/page';
import { metadata as wishlist } from './account/wishlist/page';
import { metadata as orderDetails } from './account/orders/[id]/page';
import { metadata as cart } from '../(site)/cart/page';
import { metadata as checkout } from '../(site)/checkout/page';
import { metadata as checkoutSuccess } from '../(site)/checkout/success/[orderId]/page';

describe('private route metadata', () => {
  it.each([
    accountLayout,
    account,
    addresses,
    orders,
    orderDetails,
    profile,
    wishlist,
    cart,
    checkout,
    checkoutSuccess,
  ])('disables indexing and following', (metadata) => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });

  it('renders the customer area on every request, so no CDN keeps a copy (Task 38)', () => {
    expect([accountDynamic, cartDynamic, checkoutDynamic]).toEqual([
      'force-dynamic',
      'force-dynamic',
      'force-dynamic',
    ]);
  });
});
