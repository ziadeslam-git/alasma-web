export { AdminBooksPage } from './components/admin-books-page';
export { AdminBookCreatePage, AdminBookEditPage } from './components/admin-book-form-pages';
export { BooksSubNav } from './components/books-sub-nav';

// The price operation of the book screens (Task 15), reused by the quick-discount screen of admin-pricing.
export { getAdminBook } from './api/admin-book-form-api';
export {
  listAdminBooks,
  type AdminBookListItem,
  type AdminBooksQuery,
} from './api/admin-books-api';
export { changeAdminBookPrice } from './api/admin-book-ops-api';
export { parseDiscount, parsePrice } from './lib/book-price';

// The searchable book select the admin forms share (GET /admin/books/options).
export { BookOptionPicker } from './components/book-option-picker';

// The scheduled-discount days (Cairo) shared by the price card and the quick-discount screen of admin-pricing.
export { DiscountWindowFields } from './components/discount-window-fields';
export {
  EMPTY_WINDOW,
  isWindowChanged,
  isWindowInvalid,
  windowFromBook,
  windowToBody,
  type DiscountWindow,
} from './lib/discount-window';
