# Working method

- `engineering/` is the project's memory. Every agent (coordinator or thread) works from it, not from Notion, chat history or its own memory.
- Before planning or grooming, check the facts against the code and `engineering/`; the code is the truth for state, the owner for decisions. A difference is fixed in `engineering/` in the same change.
- Every piece of work has a task file, a small fix asked in chat included: `/plan-task` → `/groom-task` when stale → `/implement-task`; a broken thing goes through `/debug-task`.
- Work that changes anything records it before it is reported: the task (status, date, result), `decisions/`, `bugs/` and the doc it changed, so the next agent can continue without asking.
- One task at a time: finish it, report, and stop.
- An endpoint the contract has → build the screen; none → `soon` or `engineering/tasks/v2/` with a backend request.
- A dispatch names the skill and the task, for example `/implement-task T043`; it does not restate the task.
- Every report ends with one git block with explicit file paths and the expected count.
