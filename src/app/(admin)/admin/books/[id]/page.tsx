import { AdminBookEditPage } from '@/modules/admin-books';

type AdminBookRouteProps = { params: Promise<{ id: string }> };

// /admin/books/{id}. The page is client-rendered inside the admin frame, like the list.
export default async function AdminBookRoute({ params }: AdminBookRouteProps) {
  const { id } = await params;

  return <AdminBookEditPage id={id} />;
}
