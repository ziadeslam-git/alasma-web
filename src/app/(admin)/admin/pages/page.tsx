import { AdminPagesPage } from '@/modules/admin-pages';

// The policies screen loads its list on the client and reads nothing from the URL, so it needs no Suspense.
export default function AdminPagesRoute() {
  return <AdminPagesPage />;
}
