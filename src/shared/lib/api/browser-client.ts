import createClient, { type Middleware } from 'openapi-fetch';

import { ApiError } from './api-error';
import { parseResponseError, parseThrownError, readRetryAfter } from './parse-error';
import type { paths } from './schema';

export type BrowserClientHooks = {
  // Supplies the in-memory access token (the AuthProvider of F1.9 provides it). Never read it from web storage.
  getAccessToken: () => string | null | undefined;
  // Called once for every 401 response, before the ApiError is thrown. Without `refreshAccessToken` the layer does
  // not retry. With it, the call happens only after the retry also got a 401 (or the refresh failed), and never for
  // the auth routes below.
  onUnauthorized?: (info: { request: Request; response: Response }) => void | Promise<void>;
  // Called once for every 403 response, before the ApiError is thrown (the response is a clone: its body is free to
  // read). The auth module uses it to tell the admin area that a permission was taken away.
  onForbidden?: (info: { request: Request; response: Response }) => void | Promise<void>;
  // Gets a new access token after a 401 on a non-auth route, or null when there is no session to renew. The auth
  // module supplies it (one shared refresh per tab and across tabs). The request is then sent ONE more time with the
  // new token; a second 401 is final. `staleToken` is the token the rejected request carried.
  refreshAccessToken?: (info: { staleToken: string | null }) => Promise<string | null>;
};

export type BrowserClientOptions = {
  // The origin the paths are appended to; the paths already start with /api/v1. Defaults to the page origin, so
  // calls stay same-origin and go through the Next rewrite.
  baseUrl?: string;
  timeoutMs?: number;
  fetch?: (input: Request) => Promise<Response>;
  // When given, every request carries `X-Correlation-Id: <id>` (the backend echoes it and logs it, so a failed call can
  // be traced). A resend after a refresh or a transient conflict keeps the same id.
  createCorrelationId?: () => string;
};

export const CORRELATION_ID_HEADER = 'X-Correlation-Id';

export const defaultTimeoutMs = 15_000;

// A 401 here means "wrong credentials / dead refresh token", not "expired access token", so it never triggers a
// refresh (a refresh on these routes would loop or hide the real error).
export const authRoutePaths: ReadonlySet<string> = new Set([
  '/api/v1/auth/login',
  '/api/v1/auth/register',
  '/api/v1/auth/refresh',
  '/api/v1/auth/logout',
  '/api/v1/auth/forgot-password',
  '/api/v1/auth/reset-password',
  '/api/v1/auth/confirm-email',
  '/api/v1/auth/confirm-email-change',
]);

function withTimeout(
  send: (input: Request) => Promise<Response>,
  timeoutMs: number,
): (input: Request) => Promise<Response> {
  return (input) => {
    const signal = AbortSignal.any([input.signal, AbortSignal.timeout(timeoutMs)]);

    return send(new Request(input, { signal, cache: input.cache }));
  };
}

function createMiddleware(
  hooks: BrowserClientHooks,
  send: (input: Request) => Promise<Response>,
  createCorrelationId?: () => string,
): Middleware {
  // An untouched copy of each in-flight request, kept only to resend it once after a refresh (a body can be read
  // once). Only filled when the hook exists, and always emptied when the response arrives.
  const pending = new Map<string, { copy: Request; token: string | null }>();

  async function retryOnce(id: string, schemaPath: string, response: Response): Promise<Response> {
    const entry = pending.get(id);

    if (!entry || authRoutePaths.has(schemaPath) || !hooks.refreshAccessToken) {
      return response;
    }

    const fresh = await hooks.refreshAccessToken({ staleToken: entry.token }).catch(() => null);

    if (!fresh) {
      return response;
    }

    const headers = new Headers(entry.copy.headers);
    headers.set('Authorization', `Bearer ${fresh}`);

    try {
      const retry = new Request(entry.copy.clone(), { headers });
      entry.copy = retry.clone();
      return await send(retry);
    } catch (error) {
      throw parseThrownError(error);
    }
  }

  return {
    async onRequest({ request, id }) {
      const token = hooks.getAccessToken();

      if (createCorrelationId && !request.headers.has(CORRELATION_ID_HEADER)) {
        request.headers.set(CORRELATION_ID_HEADER, createCorrelationId());
      }

      if (token) {
        request.headers.set('Authorization', `Bearer ${token}`);
      }

      pending.set(id, { copy: request.clone(), token: token ?? null });

      return request;
    },
    async onResponse({ request, response, schemaPath, id }) {
      if (response.ok) {
        pending.delete(id);

        return undefined;
      }

      let final = response;
      let hasRetriedAuth = false;

      if (response.status === 401 && hooks.refreshAccessToken) {
        hasRetriedAuth = true;
        final = await retryOnce(id, schemaPath, response);

        if (final.ok) {
          pending.delete(id);
          return final;
        }
      }

      if (final.status === 409 && final.headers.has('Retry-After')) {
        const problem = await parseResponseError(final.clone());
        const seconds = readRetryAfter(final.headers.get('Retry-After'));
        const entry = pending.get(id);
        if (problem.code === 'transient_conflict' && seconds !== undefined && entry) {
          try {
            await new Promise<void>((resolve, reject) => {
              if (request.signal.aborted) {
                reject(request.signal.reason);
                return;
              }
              const timer = setTimeout(
                () => {
                  request.signal.removeEventListener('abort', abort);
                  resolve();
                },
                Math.min(seconds, 2) * 1000,
              );
              const abort = () => {
                clearTimeout(timer);
                reject(request.signal.reason);
              };
              request.signal.addEventListener('abort', abort, { once: true });
            });
            final = await send(entry.copy.clone());
            if (final.status === 401 && hooks.refreshAccessToken && !hasRetriedAuth) {
              final = await retryOnce(id, schemaPath, final);
            }
            if (final.ok) return final;
          } catch (error) {
            throw parseThrownError(error);
          } finally {
            pending.delete(id);
          }
        }
      }
      pending.delete(id);

      const isAuthRoute = authRoutePaths.has(schemaPath);

      if (final.status === 401 && !(hooks.refreshAccessToken && isAuthRoute)) {
        await hooks.onUnauthorized?.({ request, response: final.clone() });
      }

      if (final.status === 403) {
        await hooks.onForbidden?.({ request, response: final.clone() });
      }

      throw await parseResponseError(final);
    },
    onError({ error, id }) {
      pending.delete(id);

      return error instanceof ApiError ? undefined : parseThrownError(error);
    },
  };
}

// For Client Components: same-origin, cookies included, bearer token from the injected getter, every failure
// thrown as an ApiError (a non-2xx response, a network failure or a timeout).
export function createBrowserClient(hooks: BrowserClientHooks, options: BrowserClientOptions = {}) {
  const send = withTimeout(
    options.fetch ?? ((input: Request) => globalThis.fetch(input, { cache: input.cache })),
    options.timeoutMs ?? defaultTimeoutMs,
  );
  const client = createClient<paths>({
    baseUrl: options.baseUrl ?? globalThis.location?.origin ?? '',
    credentials: 'include',
    fetch: send,
  });

  client.use(createMiddleware(hooks, send, options.createCorrelationId));

  return client;
}
