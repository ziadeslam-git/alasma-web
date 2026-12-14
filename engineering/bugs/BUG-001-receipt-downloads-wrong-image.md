# BUG-001 · Payment receipt downloads a person's photo

Status: Open
Task: F3-10 (payment review queue and transfer receipt). Traced by feature, not by cause yet.
Fix task: none
Found: before 2026-12-14, by the owner, in the dashboard. Recorded in Notion "V1 Closing Plan" (https://app.notion.com/p/431d82e8642881d7a550d52a88aedf3f).

## What happens

Opening or downloading a transfer receipt gave a photo of a person instead of the uploaded receipt.
Expected: the file the customer uploaded with `POST /orders/{id}/payment-proof`.
Evidence: none yet. Needs one repro by the owner: order id, which button, and the URL that opened.

## Cause

Unknown. Not yet known whether it is the frontend (wrong URL or cached image) or the backend (wrong stored file).
If it is the backend, add a bug in AlAsmaPro that names this one.

## Fix

None yet.
