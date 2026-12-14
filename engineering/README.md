# Engineering - alasma-web (frontend)

Read this file first in every session. It tells you where everything is, so you read only what the task needs.

## The Al-Asma family

| Repo                   | What it is                                                                                 | Status     |
| ---------------------- | ------------------------------------------------------------------------------------------ | ---------- |
| AlAsmaPro              | .NET 10 API: store, orders, payments, admin, publishing packages                           | V1 closing |
| alasma-web (this repo) | Next.js storefront, customer area and admin dashboard. Talks to the API over HTTP only     | V1 closing |
| AlAsma.Admin           | Earlier authors, contracts and sales system (ASP.NET Core MVC). Finished, separate product | Archived   |

V1 closes first, then V2 (`tasks/v2/`). Each repo keeps its own `engineering/` folder with the same shape. A task
that needs both repos has a task in each, linked by `Pair:`. The backend always delivers first.

## Map

| File                                               | Read it when                                                     |
| -------------------------------------------------- | ---------------------------------------------------------------- |
| [product.md](product.md)                           | You need what the product does, its users and areas              |
| [architecture.md](architecture.md)                 | You touch any code: folders, modules, dependency rule, rendering |
| [api-contract.md](api-contract.md)                 | The task reads or writes API data                                |
| [design-system/README.md](design-system/README.md) | The task changes anything visible                                |
| [conventions.md](conventions.md)                   | Before writing code: the short contract and Definition of Done   |
| [testing.md](testing.md)                           | Before running or writing tests                                  |
| [decisions/README.md](decisions/README.md)         | A task touches something already decided                         |
| [tasks/README.md](tasks/README.md)                 | Always: the task index, status flow and how a task is written    |
| [bugs/README.md](bugs/README.md)                   | You find or fix a bug: every bug links to the task it came from  |

`AGENTS.md` and `CLAUDE.md` keep the full rules and win over everything here. These files point into them and into
Notion instead of copying them, so nothing is written twice and nothing goes stale.

## How work runs (skills in `.claude/skills/`)

1. `/plan-task` turns a request into one task file. Zero assumptions: every unknown becomes an open question.
2. `/groom-task TXXX` checks the task against the code, the API contract, the design frame and earlier tasks.
3. `/implement-task TXXX` builds a Ready task bottom-up and stops on anything unexpected.
4. `/close-task TXXX` is the last step of every task: task file, week index and every doc the task changed.
5. `/log-bug` records a bug and links it both ways to the task it came from.

Agents never add, commit or push; the owner commits.
