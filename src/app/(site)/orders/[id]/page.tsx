import { redirect } from 'next/navigation';

import { orderRoute } from '@/shared/config/routes';

// The order e-mails of the API link to /orders/{id}; the screen itself lives in the account area.
export default async function OrderEmailLinkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  redirect(orderRoute(id));
}
