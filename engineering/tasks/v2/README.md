# V2 - alasma-web

Everything deferred from V1. The backend keeps the master list: AlAsmaPro `engineering/tasks/v2/README.md`
(source: Notion "Version 2", https://app.notion.com/p/419d82e86428816b8db7eedd2b1c4c5a). A V2 item that needs a
screen gets a `TXXX` task here, with `Pair:` naming the backend task, when V2 opens. No item joins V1 without the
owner's decision.

## Backend items that will need frontend work

| Backend item                                  | Frontend side today                |
| --------------------------------------------- | ---------------------------------- |
| V2-15 Sample PDF link                         | `book-sample-pdf` is `soon`        |
| V2-17 Notify me, abandoned cart reminder      | `reservations-notify-me` is `soon` |
| V2-18 Excel reports                           | Reports page exports CSV and print |
| V2-19, V2-24 Online payment (books, packages) | `pay-online-gateway` is `soon`     |
| V2-21 Review rejection reason                 | Admin reviews page                 |
| V2-22 Outside authors' pages                  | Authors module                     |
| V2-25 More languages, branches                | `language-switch-en` is `soon`     |

## Frontend-only items already marked V2 in `features.ts`

| Flag                   | State  | Why                                      |
| ---------------------- | ------ | ---------------------------------------- |
| `notifications-center` | hidden | No notifications API (F2 Task 41)        |
| `reading-goal`         | hidden | No goal or progress API (Task 41)        |
| `my-books`             | hidden | No purchased-books library API (Task 41) |

Other `soon` flags in `src/shared/config/features.ts` are design items with no API yet. Each one becomes a task
only when its backend exists.
