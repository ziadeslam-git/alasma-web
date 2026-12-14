# Real-API e2e runbook (owner only)

Run from `E:\Projects\alasma-web`. Every real-API spec is skipped unless `E2E_REAL_API=1`. Each spec spawns its OWN
isolated API on port 5391 (never 5198, the main backend) and stops it afterwards. The API needs a `*_FrontendDev` database.
Credentials live only in your shell: never in a file, a log or a report. In PowerShell `$env:X=''` DELETES a variable, so
use `Remove-Item Env:X` to clear one.

## Variables

| Variable                                      | Used by                 | Account                                                 |
| --------------------------------------------- | ----------------------- | ------------------------------------------------------- |
| `ConnectionStrings__Default`                  | all real specs          | connection string of a `_FrontendDev` database          |
| `E2E_CUSTOMER_EMAIL`, `E2E_CUSTOMER_PASSWORD` | cart, orders, lifecycle | an isolated customer with an empty cart                 |
| `E2E_ADMIN_EMAIL`, `E2E_ADMIN_PASSWORD`       | lifecycle, routes smoke | a SuperAdmin                                            |
| `E2E_STAFF_EMAIL`, `E2E_STAFF_PASSWORD`       | role access             | an Admin with the default role and no extra permissions |

## Commands

Set the variables once per PowerShell window (replace the placeholders):

```powershell
$env:E2E_REAL_API='1'; $env:ConnectionStrings__Default='<_FrontendDev connection string>'; $env:E2E_CUSTOMER_EMAIL='<customer email>'; $env:E2E_CUSTOMER_PASSWORD='<customer password>'; $env:E2E_ADMIN_EMAIL='<superadmin email>'; $env:E2E_ADMIN_PASSWORD='<superadmin password>'; $env:E2E_STAFF_EMAIL='<admin email>'; $env:E2E_STAFF_PASSWORD='<admin password>'
```

Task 36 specs, one at a time:

```powershell
pnpm exec playwright test e2e/real-admin-routes-smoke.spec.ts --project=desktop-1280 --workers=1 --trace off
```

```powershell
pnpm exec playwright test e2e/real-admin-role-access.spec.ts --project=desktop-1280 --workers=1 --trace off
```

```powershell
pnpm exec playwright test e2e/real-admin-order-lifecycle.spec.ts --project=desktop-1280 --workers=1 --trace off
```

Everything real (all `real-*.spec.ts` and the other real-API specs):

```powershell
pnpm exec playwright test real --project=desktop-1280 --workers=1 --trace off
```

Clean up afterwards:

```powershell
Remove-Item Env:E2E_REAL_API,Env:ConnectionStrings__Default,Env:E2E_CUSTOMER_EMAIL,Env:E2E_CUSTOMER_PASSWORD,Env:E2E_ADMIN_EMAIL,Env:E2E_ADMIN_PASSWORD,Env:E2E_STAFF_EMAIL,Env:E2E_STAFF_PASSWORD
```

Then check that ports 3101 and 5391 are free:

```powershell
Get-NetTCPConnection -LocalPort 3100,3101,3105,5391 -ErrorAction SilentlyContinue
```

## What each Task 36 spec proves

- `real-admin-order-lifecycle`: a customer places a bank-transfer order and uploads a receipt; the SuperAdmin accepts the
  payment, confirms, prepares, ships and delivers it (each status asserted in the admin UI) and opens the print page.
- `real-admin-role-access`: the default Admin reaches orders and alerts and gets the friendly forbidden state on books,
  users, settings, permissions, audit log and payments, with no server error.
- `real-admin-routes-smoke`: every `BUILT_ADMIN_ROUTES` page opens as a SuperAdmin at 390px with no console error, no 5xx
  and no sideways scroll.

A failure is reported back to the coordinator with the spec name and the printed error (no credentials).
