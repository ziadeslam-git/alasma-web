# Decisions - alasma-web

Decisions already made live in these places. Read the one a task touches before changing anything.

| Where                         | What                                                                             |
| ----------------------------- | -------------------------------------------------------------------------------- |
| `CLAUDE.md`                   | Owner decisions that outrank the frames, the frame-port rule                     |
| `AGENTS.md`                   | Folder, API, auth, client boundary, Soon, detail-route (ISR) and rendering rules |
| Notion "Overview & Decisions" | Product and frontend decisions (ADR list, including ADR-18)                      |
| Week READMEs in `tasks/v1/`   | "Key decisions" taken during each week                                           |

## New decisions

A new decision gets its own file here, `ADR-XXX-short-name.md`:

```markdown
# ADR-XXX · title

Status: Proposed | Accepted | Replaced by ADR-YYY
Date: YYYY-MM-DD
Tasks: T0XX

## Context

## Decision

## Consequences
```

A task whose open question is answered by the owner records the answer in the task file and, if it is a lasting
rule, as an ADR here.
