import { AuthorEditPage } from '@/modules/admin-taxonomy';

type AdminAuthorRouteProps = { params: Promise<{ id: string }> };

// /admin/authors/{id}. The page is client-rendered inside the admin frame, like the list.
export default async function AdminAuthorRoute({ params }: AdminAuthorRouteProps) {
  const { id } = await params;

  return <AuthorEditPage id={id} />;
}
