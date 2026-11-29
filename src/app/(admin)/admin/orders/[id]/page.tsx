import { AdminOrderDetailsPage } from '@/modules/admin-orders';

type AdminOrderRouteProps = { params: Promise<{ id: string }> };

// /admin/orders/{id}. The page is client-rendered inside the admin frame, like the list.
export default async function AdminOrderRoute({ params }: AdminOrderRouteProps) {
  const { id } = await params;

  return <AdminOrderDetailsPage id={id} />;
}
