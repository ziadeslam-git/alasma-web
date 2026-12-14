import { AdminHighlightsPage } from '@/modules/admin-highlights';
import { PagesSubNav } from '@/modules/admin-pages';

export default function AdminHighlightsRoute() {
  return <AdminHighlightsPage subNav={<PagesSubNav current="highlights" />} />;
}
