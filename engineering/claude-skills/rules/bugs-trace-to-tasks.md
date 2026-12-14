# Bugs trace to tasks

- There is no bugs folder: every bug is one line in the `## Bugs` section of the task it belongs to.
- Every task file has `## Bugs`; it reads `None recorded.` until the first bug.
- Line format: ``- YYYY-MM-DD · <symptom> → cause: <cause> → fix: <fix> (`path`) · status: Fixed`` (or `Open`).
- Find the owning task by the failing path in the tasks' `## Where` / `## How`, then by feature or frame; if two fit, ask.
- No owning task (missing behaviour, not a regression) → ask the owner; plan it with `/plan-task`.
- Cause in the API → record it here as `Open` and write a backend request in the report; the backend repo is read-only.
- A fixed bug gets a test that fails before the fix and passes after.
- Never weaken, skip or delete a test or an assertion to close a bug.
- Use `/debug-task` for every bug.
