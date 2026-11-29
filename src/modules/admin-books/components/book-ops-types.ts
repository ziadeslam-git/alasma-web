import type { AdminBookDetails } from '../api/admin-book-form-api';

// What every operation card on the edit page gets: the book as the API has it now, whether the card is locked (the
// form has unsaved edits, or the book is deleted), and what to do with the book an operation answers with.
export type CardProps = {
  book: AdminBookDetails;
  disabled: boolean;
  onChanged: (book: AdminBookDetails) => void;
};
