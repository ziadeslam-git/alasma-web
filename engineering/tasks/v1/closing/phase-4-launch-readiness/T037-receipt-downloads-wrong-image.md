# T037 · الإيصال اللي كان بينزل صورة شخص

Status: Blocked Depends on: —

## What

From the plan "📌 لسه مفتوح": الإيصال اللي كان بينزل صورة شخص: السبب لسه ما اتأكدش، محتاج تجربة من Ziad.

## Why

Downloading a receipt returned a person's photo instead of the receipt.

## How

Already in place: the receipt now shows inside the site with a download button
(`src/modules/admin-payments/components/receipt-preview.tsx`, T034). Next: Ziad reproduces on the live site; then
trace which URL the download used.

## Acceptance Criteria

- [ ] The download returns the order's receipt on the live site.

## Blockers

- Needs Ziad's reproduction.

## Open Questions

- Q1: Does it still happen after the in-site receipt preview? -> Answer: unanswered (Ziad)

## Bugs

- 2026-12-13 · Downloading a receipt saved a person's photo → cause: not confirmed → fix: none yet
  (`src/modules/admin-payments/components/receipt-preview.tsx`) · status: Open
