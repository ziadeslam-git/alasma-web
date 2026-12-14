# T033 · تجربة رفع الصور: المهلة والتحميل

Status: Done Depends on: — Track: V1 closing · 2026-12-13

## Required

From the plan "✅ تجربة رفع الصور (2026-12-13)":

- سبب «الطلب أخد وقت أطول»: رفع الأدمن كان بمهلة 15 ثانية. بقت 3 دقايق.
- نسبة تحميل فوق الصورة، ودايرة على زرار الحفظ، وخانة ربط الحساب اتشالت.
- الفحوصات: 2390 unit و1037 متصفح ناجحين، و15 متصفح في المتجر بيقعوا على آخر commit برضه (محتاجين تاسك لوحدهم).

## Implemented

Admin uploads time out after 3 minutes and report progress.

## Where

- `src/modules/auth/api/auth-client.ts` — `UPLOAD_TIMEOUT_MS = 180_000`.
- `src/shared/lib/api/upload-fetch.ts` — `xhr.upload.onprogress` → `setUploadProgress`.

## Acceptance

- [x] 3-minute timeout and upload progress — evidence: files above.

## Notes

The 15 failing store browser tests are in T034's Bugs.

## Bugs

None recorded.
