# F1-69 · اختبارات real-api بتفشل أحياناً لما spec بيبدأ والـAPI اللي قبله لسه بيتقفل

Status: Done
Depends on: F1-59
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** الـ specs المتتالية بتشغّل وتقفل API على نفس البورت 5391، وspec ممكن يفحص البورت لحظة قفل اللي قبله فيطلع `ECONNREFUSED`. نحل بانتظار حالة ملاحظة (البورت فعلاً اتحرر، والـAPI الجديد جاهز على `/health`) داخل helper `e2e/support/real-api-server.ts`، من غير timeouts ثابتة ولا retries.

**بيعتمد على:** مهمة 59.

## Implemented

- Fixed by F1-72: the real-API helper clears the log between specs and waits for a fresh «Now listening on» line.

## Where

- `e2e/support/real-api-server.ts` — log reset and readiness poll
- `e2e/support/real-api-port.ts` — port

## Acceptance

- [x] 10 تشغيلات متتالية للـ real-API specs كلها بدون فشل بسبب البورت — evidence: covered by F1-72 (Notion result 2026-11-17)

## Notes

- Old name (Notion): مفيش (فشل مرة واحدة في تشغيل مهمة 61–66)

Notion record:

**النتيجة (2026-11-17):** اتغطت بالكامل من مهمة 72: السبب الجذري اتلقى في `e2e/support/real-api-server.ts` (الـlog ما بيتمسحش بين الـspecs فبيتحسب الـAPI جاهز بسبب سطر «Now listening» القديم) واتصلح.

## Bugs

None recorded.
