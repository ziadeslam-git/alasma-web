# V2-25 · إدارة متعددة الفروع ومزيد من اللغات

Status: To Do Depends on: AlAsmaPro V2-25
Pair: AlAsmaPro V2-25

## What

From Notion "Version 2" (ميزات منتجية مؤجّلة): إدارة متعددة الفروع ومزيد من اللغات (لما تتقرر خارطة الطريق لـ V3).
Frontend side: the English (LTR) site of `design/English.dc.html` and the language switch; branch screens if the
backend item brings them.

## Why

- Open Questions #3: «النسخة الإنجليزية (LTR) ضمن V1؟ — ✅ محسوم: مؤجلة، مع تهيئة البنية للـ i18n». BRD B11.
- Design Coverage Audit: English «⏸ مؤجل عن قصد (V2 / Soon)»، `language-switch-en` = soon، V2؛ مهمة 54: «V2 رسمياً».
- Version 2 open question: «إدارة متعددة الفروع واللغات: مستنية قرار خارطة طريق V3».
- Main spec (client document, دعم العربية والإنجليزية عند الإطلاق): «يُطلق الموقع باللغتين العربية والإنجليزية من
  البداية، مع توفير وسيلة واضحة للتبديل بين اللغتين. يجب أن تدعم الواجهة اتجاه الكتابة من اليمين إلى اليسار (RTL)
  للعربية ومن اليسار إلى اليمين (LTR) للإنجليزية.»
- Main spec (V1 page): «واجهة ثنائية اللغة | عربي/إنجليزي مع RTL/LTR (بيانات الكتب بالعربية فقط في V1)»; §9 moves «ترجمة
  بيانات الكتب للإنجليزية» out of V1.
- Main spec (client document, مؤجّل): «تأجيل إدارة المخازن المتعددة … يقتصر الإصدار الأول على مخزن واحد».

## How

Not planned yet.

From code (c225f6b):

- Flag `language-switch-en` = `soon`; no component reads it.
- `src/app/layout.tsx`: `<html lang="ar" dir="rtl">`; no `[locale]` segment and no next-intl. FE-ADR-5: «groups move
  under `[locale]` if it comes».
- Ready for LTR: logical properties only (`stylelint-use-logical`), every string in `src/i18n/messages/ar.json`,
  numbers through `src/shared/lib/format`.
- `GET /me` has `preferredLanguage`; `src/modules/account/components/profile-form.tsx` sends it back unchanged.
- `design/English.dc.html`: «Interface in English; book data is Arabic-only in V1».

### Screens and API

| Screen / route                | Component(s)                                                                                | Endpoint (METHOD path) | Fields shown (from the response)                                                           | States                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| Language switch · site header | `site-header.tsx` (no reader of `language-switch-en` today), frame `design/English.dc.html` | `GET /api/v1/me`       | `MeResponse.preferredLanguage`                                                             | soon: `language-switch-en`; works for visitors without `/me` (Q1 URL scheme) |
|                               |                                                                                             | `PUT /api/v1/me`       | body `UpdateMeCommand.preferredLanguage` (today sent back unchanged by `profile-form.tsx`) |                                                                              |

| Screen / route               | Component(s)                                                  | Endpoint (METHOD path)                                               | Fields shown (from the response)                                    | States                     |
| ---------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------- | -------------------------- |
| Every public page in English | all `(site)` routes under a `[locale]` segment (FE-ADR-5, Q1) | `GET /api/v1/shipping/zones`                                         | `ShippingZonePublicDto.nameEn` (the only translated API data today) | soon: `language-switch-en` |
|                              |                                                               | English book data (titles, descriptions): no field, Open Question Q2 | —                                                                   |                            |

| Screen / route    | Component(s) | Endpoint (METHOD path)                  | Fields shown (from the response) | States                             |
| ----------------- | ------------ | --------------------------------------- | -------------------------------- | ---------------------------------- |
| Branches (if any) | no frame     | branch routes: none, AlAsmaPro V2-25 Q1 | —                                | only after the V3 roadmap decision |

## Acceptance Criteria

- [ ] `language-switch-en` turns `live` only after AlAsmaPro V2-25 is Done and the real-API e2e passed on Ziad's
      machine.
- [ ] The English pages match `design/English.dc.html` at 390 and 1280.

## Blockers

- The V3 roadmap decision (Version 2 open question) and AlAsmaPro V2-25.

## Open Questions

- Q1: URL scheme for English: `[locale]` route groups (FE-ADR-5) or another way? -> Answer: unanswered (Ziad)
- Q2: Do book data (titles, descriptions) get English too, or stay Arabic as the frame says? -> Answer: unanswered
  (Ziad)

## Bugs

None recorded.

## Notes

- «أين تجد الكتب» has its own item, [V2-26](V2-26-where-to-find-books.md); its Q2 asks whether it joins this one.
