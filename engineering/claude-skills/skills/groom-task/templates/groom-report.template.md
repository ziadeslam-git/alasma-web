# Groom report · TXXX · <عنوان التاسك>

Date: YYYY-MM-DD Status before: <To Do | Blocked | Ready> Depends on: <IDs and their status>

## Current logic

- <الكود بيعمل إيه النهارده> — `path:line`

## Impact on the code

| Layer      | Files                                  | Change                                  |
| ---------- | -------------------------------------- | --------------------------------------- |
| Contract   | `src/shared/lib/api/openapi.json`      | <operations used; missing ones>         |
| Module     | `src/modules/<feature>/api/`, `hooks/` | <new / changed / none>                  |
| Components | `src/modules/<feature>/components/`    | <frame `design/<Frame>.dc.html` region> |
| Page       | `src/app/<group>/<route>/page.tsx`     |                                         |
| Config     | `features.ts`, `routes.ts`, `ar.json`  |                                         |
| Tests      | `*.test.tsx`, `e2e/...`                |                                         |

Backend dependency: <none | AlAsmaPro TXXX, delivered or not>

## Drift

| Item                               | Task says | Code / contract / frame / BRD / TRD / earlier task says | Action                                  |
| ---------------------------------- | --------- | ------------------------------------------------------- | --------------------------------------- |
| <field, route, flag, region, rule> | <...>     | <...> (`path:line` or doc § section)                    | <ask Q1 / fix task / update TRD / none> |

## Questions

1. <سؤال>؟ Options: a) <...> b) <...>. Recommended: <a>, because <...>.

## Rewrite decision

- Rewrite: <yes / no>; sections: <What, How, Acceptance Criteria>
- Docs to update: <`engineering/TRD.md` § <section>, ... / none>
- Status after: <Ready | Blocked (Q1, Q2) | To Do (waits on TXXX) | Done or Cancelled (already in code: `path:line`)>
