import { uploadFetch } from '@/shared/lib/api/upload-fetch';
import { createBrowserClient, type BrowserClientHooks } from '@/shared/lib/api';
import { createAdminClient, createCorrelationId, type AdminClient } from '@/shared/lib/api/admin';

import { AUTH_TIMEOUT_MS } from '../auth-constants';
import { endSession, ensureFreshSession } from '../session/auth-session';
import { notifyForbidden } from '../session/forbidden-events';
import { sessionHint } from '../session/session-hint';
import { sessionStore } from '../session/session-store';
import { createAuthApi } from './auth-api';
import { storefrontRefresh } from './storefront-refresh';

type ApiClient = ReturnType<typeof createBrowserClient>;

// A 5 MB image over a slow mobile connection needs far more than the default 15 seconds. Only the upload client
// (getUploadApiClient) uses this value; every other call keeps the default timeout.
export const UPLOAD_TIMEOUT_MS = 180_000;

export { AUTH_TIMEOUT_MS };

// A PDF is drawn on the server and a report file is built from many rows: a busy server needs more than the default 15
// seconds. Only the admin downloads (order documents, report CSV and print pages) use this client.
export const DOWNLOAD_TIMEOUT_MS = 60_000;

const EMAIL_NOT_CONFIRMED_CODE = 'email_not_confirmed';

let client: ApiClient | null = null;
let uploadClient: ApiClient | null = null;
let authClient: ApiClient | null = null;
let adminClient: AdminClient | null = null;
let adminUploadClient: AdminClient | null = null;
let adminDownloadClient: AdminClient | null = null;

// Bearer token from memory, and on a 401 (outside the auth routes) one shared refresh and one retry.
const hooks: BrowserClientHooks = {
  getAccessToken: () => sessionStore.getAccessToken(),
  onUnauthorized: () => {
    // a visitor with no session who hits a protected endpoint has nothing to end
    if (sessionStore.getAccessToken() !== null || sessionHint.has()) {
      endSession();
    }
  },
  onForbidden: async ({ response }) => {
    if (sessionStore.getAccessToken() === null) {
      return;
    }

    // 403 email_not_confirmed is about the account, not about a permission: the admin area ignores it
    const problem = (await response.json().catch(() => null)) as { code?: unknown } | null;

    if (problem?.code !== EMAIL_NOT_CONFIRMED_CODE) {
      notifyForbidden();
    }
  },
  refreshAccessToken: async ({ staleToken }) => {
    if (sessionStore.getAccessToken() === null && !sessionHint.has()) {
      return null;
    }

    try {
      return await ensureFreshSession({ staleToken });
    } catch {
      return null;
    }
  },
};

// The browser client every feature uses. Created on first use, in the browser. Every request carries an
// X-Correlation-Id (the API echoes and logs it), so a failure a customer reports can be found in the API log.
export function getApiClient(): ApiClient {
  client ??= createBrowserClient(hooks, { createCorrelationId });

  return client;
}

function withStorefrontRefresh(admin: AdminClient): AdminClient {
  admin.use(storefrontRefresh);

  return admin;
}

// The client of every /api/v1/admin/* call: the same hooks (token from memory, one shared refresh, onForbidden), plus an
// X-Correlation-Id on each request. Admin file uploads pass `timeoutMs: UPLOAD_TIMEOUT_MS` through the second argument.
export function getAdminApiClient(): AdminClient {
  adminClient ??= withStorefrontRefresh(createAdminClient(hooks));

  return adminClient;
}

export function getAdminUploadApiClient(): AdminClient {
  adminUploadClient ??= withStorefrontRefresh(
    createAdminClient(hooks, { fetch: uploadFetch, timeoutMs: UPLOAD_TIMEOUT_MS }),
  );

  return adminUploadClient;
}

// The admin client with a 60 second timeout, for the PDF, CSV and printable-page downloads.
export function getAdminDownloadApiClient(): AdminClient {
  adminDownloadClient ??= withStorefrontRefresh(
    createAdminClient(hooks, { timeoutMs: DOWNLOAD_TIMEOUT_MS }),
  );

  return adminDownloadClient;
}

// The same client with a longer timeout, for file uploads only.
export function getUploadApiClient(): ApiClient {
  uploadClient ??= createBrowserClient(hooks, {
    createCorrelationId,
    fetch: uploadFetch,
    timeoutMs: UPLOAD_TIMEOUT_MS,
  });

  return uploadClient;
}

// The same hooks with the longer auth timeout.
export function getAuthTimeoutApiClient(): ApiClient {
  authClient ??= createBrowserClient(hooks, { createCorrelationId, timeoutMs: AUTH_TIMEOUT_MS });

  return authClient;
}

export const getAuthApi = () => createAuthApi(getAuthTimeoutApiClient());
