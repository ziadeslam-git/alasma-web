import type { ReactNode } from 'react';
import { RequireAuth } from '@/modules/auth';
import { CheckoutProvider } from '@/modules/checkout';

// Checkout (and its success page): never served from a shared cache (Task 38).
export const dynamic = 'force-dynamic';

export default function CheckoutLayout({ children }: { children: ReactNode }) {
  return (
    <RequireAuth>
      <CheckoutProvider>{children}</CheckoutProvider>
    </RequireAuth>
  );
}
