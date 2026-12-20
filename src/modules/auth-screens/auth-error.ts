import messages from '@/i18n/messages/ar.json';
import { ApiError, getApiErrorMessage } from '@/shared/lib/api';

// The words for a failed auth call: a timeout asks the user to check the connection (the request may be on a slow
// line); everything else keeps the shared message.
export function getAuthErrorMessage(error: ApiError): string {
  return error.kind === 'timeout' ? messages.auth.timeoutError : getApiErrorMessage(error);
}
