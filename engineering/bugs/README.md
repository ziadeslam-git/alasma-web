# Bugs - alasma-web

Every bug traces back to the task that introduced it, so the fix lands in the right place and the task's history
stays true.

## How

1. `/log-bug` creates `BUG-XXX-short-name.md` from [\_template.md](_template.md).
2. `Task:` names the task the bug came from (`F3-10`, `T004`, ...). If it cannot be traced yet, write `unknown`
   and say what you checked; the bug stays open until it is traced.
3. The task file gets a line under `## Bugs` pointing back to the bug. Both links are written in the same change.
4. The fix is its own small task (`/plan-task`) unless it is a one-line fix inside a task that is still open.
5. A bug that comes from the backend gets a bug in AlAsmaPro too, and each names the other.

## Index

| ID                                                  | Bug                                        | From task                                          | Status              |
| --------------------------------------------------- | ------------------------------------------ | -------------------------------------------------- | ------------------- |
| [BUG-001](BUG-001-receipt-downloads-wrong-image.md) | Payment receipt downloads a person's photo | [F3-10](../tasks/v1/week-f3-admin-launch/F3-10.md) | Open, needs a repro |
