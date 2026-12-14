# Bugs trace to tasks

- Every bug is one file in `engineering/bugs/` (date, symptom, cause, fix, status) and a row in its README.
- When a task owns the feature, add one line in its `## Bugs` section linking the bug file.
- Find the owning task by the failing path in the tasks' `## Where` / `## How`, then by feature or frame; if two fit, ask.
- No owning task (missing behaviour, not a regression) → ask the owner; plan it with `/plan-task`.
- Cause in the API → record it as `Open` and write a backend request in the report; the backend repo is read-only.
- A fixed bug gets a test that fails before the fix and passes after.
- Never weaken, skip or delete a test or an assertion to close a bug.
- Use `/debug-task` for every bug.
