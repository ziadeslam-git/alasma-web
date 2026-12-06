# Frontend deployment checklist (owner)

The API side is documented in the backend repository (`docs/deployment.md`). Read both. Secrets live only on the servers,
never in this repository, a log or a report. The frontend itself needs no secret.

## 1. Frontend environment variables

Set both **before `pnpm build` and again for `pnpm start`**: the `/api/v1` rewrite, `robots.txt` and static metadata are
fixed at build time, and Server Components read the API address at run time.

| Variable     | Example                   | If missing in production                                           |
| ------------ | ------------------------- | ------------------------------------------------------------------ |
| `SITE_URL`   | `https://www.example.com` | canonical URLs, sitemap and robots point to `localhost:3000`       |
| `API_ORIGIN` | `https://api.example.com` | no `/api/v1` rewrite (404), server pages call `127.0.0.1:5198`     |
| `NODE_ENV`   | `production`              | set by `next build` and `next start`; do not set it to other value |

There is no `NEXT_PUBLIC_API_URL`: the browser always calls `/api/v1` on the site's own origin (ADR-18).

The Cloudinary cloud name is a constant in `src/shared/config/cloudinary.ts`. If production uses another cloud, change it
there before building, or covers are blocked.

## 2. Settings the API needs for this frontend

| API setting                         | Value                                                                |
| ----------------------------------- | -------------------------------------------------------------------- |
| `Cors__AllowedOrigins__0`           | exactly `SITE_URL` (scheme, host, port). Refresh and logout check it |
| `AppLinks__FrontendBaseUrl`         | `SITE_URL` (links in emails and the QR code)                         |
| `RefreshCookie__SameSite`           | `Lax` (the browser only ever talks to the site origin)               |
| `RefreshCookie__Secure`             | `true`                                                               |
| `ForwardedHeaders__KnownProxies__0` | the address of the Next server (see the warning below)               |

If a second host name serves the site (for example without `www`), redirect it to `SITE_URL`: a different origin is
refused on refresh and logout.

**Warning, verify on Staging:** the API limits requests per IP address. Every browser call reaches the API through the
Next server, so unless the API trusts that server and receives the visitor's address in `X-Forwarded-For`, all visitors
share one limit. Test it on Staging (step 5) before going live.

## 3. Build and start

Node 22 and pnpm 10 (see `package.json`). Run in the frontend folder.

```powershell
$env:SITE_URL='https://<site host>'; $env:API_ORIGIN='https://<api host>'
```

```powershell
pnpm install --frozen-lockfile
```

```powershell
pnpm build
```

```powershell
pnpm start
```

`pnpm start` serves port 3000. Put it behind HTTPS (reverse proxy) and keep it running with the host's service manager.

## 4. Checks after deploy

```powershell
curl.exe -sI https://<site host>/
```

Expect `200`, `Strict-Transport-Security`, `X-Frame-Options: DENY`.

```powershell
curl.exe -sI https://<site host>/account
```

Expect `Cache-Control` with `no-store`.

```powershell
curl.exe -s https://<site host>/robots.txt
```

Expect `Disallow: /admin` and a `Sitemap:` line with the real host (not `localhost`).

```powershell
curl.exe -sI https://<site host>/sitemap.xml
```

Expect `200`. `503` means the site cannot reach the API.

```powershell
curl.exe -sI https://<api host>/health/live
```

Expect `200`.

## 5. Staging test (real API and SQL Server)

- [ ] Sign in, reload the page after 15 minutes or more (refresh cookie works), sign out.
- [ ] Place an order with a bank transfer and upload a receipt, then accept, ship and deliver it from `/admin`.
- [ ] Confirmation and reset emails link to the site host.
- [ ] Book covers and uploads load.
- [ ] Rate limit: fail the sign-in repeatedly from one network until refused, then sign in from a second network. It must
      still work.
- [ ] Browser console shows no Content-Security-Policy reports (the policy is Report-Only today).

## 6. Search and monitoring (owner accounts)

- [ ] Google Search Console: verify the domain, submit `https://<site host>/sitemap.xml`.
- [ ] Google Business Profile.
- [ ] Uptime monitor on `https://<api host>/health/live` and on the site home page.
- [ ] GA4: **not built**. It needs code, a CSP change and a privacy decision (a separate task).
