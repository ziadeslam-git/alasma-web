import type { Metadata } from 'next';
import { RequireAuth } from '@/modules/auth';
import { CartPageClient } from '@/modules/cart';

export const metadata: Metadata = { robots: { index: false, follow: false } };
// Customer area: never served from a shared cache (Task 38). The shell holds no user data, but it must not sit in a CDN.
export const dynamic = 'force-dynamic';
export default function CartPage() {
  return (
    <RequireAuth>
      <CartPageClient />
    </RequireAuth>
  );
}
