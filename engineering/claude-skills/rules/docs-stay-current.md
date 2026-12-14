# Docs stay current

- An owner decision → a file in `engineering/decisions/`; a technical one → the TRD table. Update the BRD/TRD section it changes in the same commit.
- A bug → a file in `engineering/bugs/` in the same commit as its fix.
- A finished task → `Status: Done` with the date and the result, in the same commit as the work.
- New or changed API data the UI depends on → `engineering/ERD.md` in the same change.
- Module, route group, folder or dependency change → `engineering/architecture.md`.
- New token, component pattern or frame mapping → `engineering/design-system/README.md`.
- New convention, gate or test rule → `engineering/conventions.md` or `engineering/testing.md`.
- Task status change → its row in the week or folder README (and the header count) and `engineering/tasks/README.md`.
- New feature key → `src/shared/config/features.ts`; new path → `src/shared/config/routes.ts`; new backend error `code` → `apiErrors` in `src/i18n/messages/ar.json`.
- New doc or new heading in a doc → `engineering/README.md` map.
- A doc you could not update → name the doc and section as owed in the report; the task is not Done until it is updated.
- Never put a Notion link or any secret in a doc; transfer the content.
