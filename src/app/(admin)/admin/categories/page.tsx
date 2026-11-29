import { BooksSubNav } from '@/modules/admin-books';
import { CategoriesPage } from '@/modules/admin-taxonomy';

// The books sub-navigation is drawn here, so the taxonomy module never imports the books module.
export default function AdminCategoriesRoute() {
  return <CategoriesPage subNav={<BooksSubNav current="categories" />} />;
}
