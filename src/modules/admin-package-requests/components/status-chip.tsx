import messages from '@/i18n/messages/ar.json';

import type { RequestStatus } from '../api/requests-api';
import styles from './requests.module.css';

const copy = messages.admin.requestsPage;
// design .sb2: in = new, wt = waiting for the owner, ok = accepted, no = rejected, gr = finished.
const TONE: Record<RequestStatus, string | undefined> = {
  Accepted: styles.chipOk,
  Completed: styles.chipGray,
  Contacted: styles.chipWait,
  New: styles.chipIn,
  Rejected: styles.chipNo,
};

export function StatusChip({ status }: { status: RequestStatus }) {
  return <span className={`${styles.chip} ${TONE[status]}`}>{copy.status[status]}</span>;
}
