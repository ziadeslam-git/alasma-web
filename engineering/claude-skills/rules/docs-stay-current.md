# Docs stay current

- Decisions live inside `engineering/BRD.md` (business) and `engineering/TRD.md` (technical); never in a separate decisions file.
- When an answer or a change alters a decision, update its BRD/TRD section in the same change. No doc may go stale.
- New or changed API data the UI depends on → `engineering/ERD.md` in the same change.
- Module, route group, folder or dependency change → `engineering/architecture.md`.
- New token, component pattern or frame mapping → `engineering/design-system/README.md`.
- New convention, gate or test rule → `engineering/conventions.md` or `engineering/testing.md`.
- Task status change → its row in the week or folder README (and the header count) and `engineering/tasks/README.md`.
- New feature key → `src/shared/config/features.ts`; new path → `src/shared/config/routes.ts`; new backend error `code` → `apiErrors` in `src/i18n/messages/ar.json`.
- New doc or new heading in a doc → `engineering/README.md` map.
- A doc you could not update → name the doc and section as owed in the report; the task is not Done until it is updated.
- Never put a Notion link or any secret in a doc; transfer the content.
