# Phase 1 · تصحيحات فورية (Immediate fixes)

Status: In Progress · 2/7 Done (1 Cancelled)

## Goal

Notion "V1 Closing Plan – Frontend + Backend", section 2 «المرحلة A: تصحيحات فورية (فرونت بس، صغيرة)». Frontend only:
seven small fixes found in the review after Week F3 (F-A1 to F-A7). No backend work and no contract change in this
phase.

## How this phase ran

- Source of truth: the shared plan page; each row has What / Why / How / Location / Validation, copied into the
  task's `## What` or `## Required`.
- Order (plan section 7): «A (فرونت، بالتوازي مع B في الباك) ← B ← C-3 وC-4 ← C-1 Smoke ← C-2 ← إطلاق». Phase A runs
  while the backend builds Phase B.
- Rules (plan section 1): one task at a time and stop after each; the frontend never builds on anything that is not
  in the schema; a `soon` flag turns `live` only after both sides delivered and Ziad ran the real-API e2e; screens at
  390 and 1280 for any UI; no git writes; no secrets.
- Design decisions (Ziad, 2026-12-09, section 5.5): the house badge is a gold medal in the cover corner with the
  house's gold quill in place of the star.
- Re-checked against the code at a693eae on 2026-12-14.

## Tasks

| ID                                                          | Task                                                                       | Depends on | Status    |
| ----------------------------------------------------------- | -------------------------------------------------------------------------- | ---------- | --------- |
| [T001](T001-offers-form-book-picker.md)                     | فورم العروض يستخدم BookOptionPicker (F-A1)                                 | —          | Ready     |
| [T002](T002-bundle-add-to-cart-live.md)                     | قلب bundle-add-to-cart لـ live (F-A2)                                      | —          | Blocked   |
| [T003](T003-home-and-event-flags.md)                        | مراجعة فلاجات الرئيسية والفعاليات (F-A3)                                   | —          | Done      |
| [T004](T004-reservation-edit-and-subscriber-bulk-delete.md) | تعديل الحجز يعرض المدة الحالية، وحذف المشتركين الجماعي على الموبايل (F-A4) | —          | Ready     |
| [T005](T005-confirm-schema-fields-wiring.md)                | تأكيد books[] وitemsCount وsuggestions (F-A5)                              | —          | Ready     |
| [T006](T006-house-edition-badge.md)                         | شارة «إصدار الدار» على كتب الدار (F-A6)                                    | —          | Done      |
| [T020](T020-notion-f2-f3-sync.md)                           | تحديث صفحات Week F2 وF3 في Notion (F-A7)                                   | —          | Cancelled |

## Phase acceptance

- [ ] F-A1: any published book can be picked in the bundle form — T001 Ready (`bundle-form.tsx` still loads the
      first 100 books at a693eae)
- [ ] F-A2: `bundle-add-to-cart` live — T002 Blocked: the public `BundleDto` has no `id` (no backend task yet)
- [x] F-A3: home and event flags wired where a public endpoint exists — evidence: T003
- [ ] F-A4: reservation edit shows the current period; subscriber bulk delete on mobile — T004 Ready
- [ ] F-A5: `books[]`, `paymentStatus`, `itemsCount` and `suggestions` wired or recorded as not wanted — T005 Ready
      (the report is done; the orders list still shows `itemsCount` and a dash for payment status)
- [x] F-A6: the house medal on `isOwn` books — evidence: T006
- [x] F-A7: cancelled; the Notion week pages are archived — T020
