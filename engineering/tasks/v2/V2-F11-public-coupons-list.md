# V2-F11 · قائمة الكوبونات العامة

Status: To Do Depends on: —

## What

The public coupons list on the offers page (flag `public-coupons-list`).

## Why

- V1 Closing Plan §5 (فرونت soon): «الكوبونات العامة».

## How

Not planned yet.

From code (c225f6b): `public-coupons-list` is `soon` and mapped to backend flag `Marketing.Coupons`
(`feature-flags.ts`); no component reads it. Public coupon endpoint: `POST /coupons/validate` only.

## Acceptance Criteria

- [ ] The list shows only coupons the API marks public.

## Blockers

- No public list endpoint; no backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: Which coupons are public, and is there a frame for the list? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
