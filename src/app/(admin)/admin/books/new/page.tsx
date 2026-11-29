import { AdminBookCreatePage } from '@/modules/admin-books';

// /admin/books/new. The page is client-rendered inside the admin frame, like the list.
export default function AdminBookNewRoute() {
  return <AdminBookCreatePage />;
}
