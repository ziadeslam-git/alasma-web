import messages from '@/i18n/messages/ar.json';

import type { BookRequestStatus } from '../api/book-requests-api';
import styles from './book-requests.module.css';

const copy = messages.admin.bookRequestsPage;
const TONE: Record<BookRequestStatus, string | undefined> = {
  Approved: styles.chipOk,
  Pending: styles.chipWait,
  Rejected: styles.chipNo,
};

export function BookRequestStatusChip({ status }: { status: BookRequestStatus }) {
  return <span className={`${styles.chip} ${TONE[status]}`}>{copy.status[status]}</span>;
}
