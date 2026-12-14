# Tasks - alasma-web

One task = one problem = one file. Tasks are grouped by version, then by week.

## Index

| Folder                                                                         | What                             | Tasks      | State                                                     |
| ------------------------------------------------------------------------------ | -------------------------------- | ---------- | --------------------------------------------------------- |
| [v1/week-f1-foundation-storefront](v1/week-f1-foundation-storefront/README.md) | Foundation and public storefront | 83         | Done in Notion (F1-63, F1-68, F1-77 marked Ready there)   |
| [v1/week-f2-customer-flows](v1/week-f2-customer-flows/README.md)               | Cart, checkout, orders, account  | 29         | Done (F2-7, F2-8, F2-9 need a real-API check)             |
| [v1/week-f3-admin-launch](v1/week-f3-admin-launch/README.md)                   | Dashboard and launch readiness   | 52         | In progress (F3-36 smoke, F3-39 deploy wait on the owner) |
| [v1/closing](v1/closing/README.md)                                             | What is left before V1 is closed | 19         | Open                                                      |
| [v2](v2/README.md)                                                             | Everything deferred from V1      | see folder | To Do                                                     |

## Task IDs

- Weeks F1 to F3 keep their Notion numbers with a week prefix: `F3-10` is Week F3, task 10 (أ = a, ب = b, ج = c).
  Their files are short records that point to the Notion page holding the full brief.
- Every new task gets the next global number of this repo: `T001`, `T002`, ... File name:
  `TXXX-short-english-name.md`.
- A task needing both repos names its partner in `Pair:` (for example `AlAsmaPro T001`). The backend delivers the
  endpoint, `openapi.json` and tests first; then this repo runs `pnpm api:sync` and wires it.

## Status flow

```text
To Do -> Ready -> In Progress -> Done
  \        \           \
   +--------+-----------+--> Blocked (say what unblocks it)     Cancelled (say why)
```

- **To Do**: written, not yet groomed.
- **Ready** only when all three hold: every open question is answered, every task in `Depends on` is Done (and its
  backend pair is delivered in `openapi.json`), and every related decision is Accepted.
- **In Progress**: one task at a time.
- **Done**: only through `/close-task`, after the Definition of Done in [../conventions.md](../conventions.md).
- **Blocked**: the Blockers section says who or what unblocks it.

## Writing a task

Copy [\_template.md](_template.md). The order is fixed: What, Why, How, Acceptance Criteria, Blockers, Open
Questions, Reuse, Bugs, Log. Use `/plan-task`; do not write task files by hand without it.

## Rules

1. One problem per task. If it grows past one problem, split it and link the parts in `Depends on`.
2. Zero assumptions. Anything not written in the task, the docs, the frame or the code is an open question.
3. No duplicate tasks. Search this folder first; if a similar task exists, extend it or say what differs.
4. The week README and this index are updated in the same change as the task file.
5. Every bug links back to the task it came from ([../bugs/README.md](../bugs/README.md)).
