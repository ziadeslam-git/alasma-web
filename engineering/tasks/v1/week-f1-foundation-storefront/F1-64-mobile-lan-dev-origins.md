# F1-64 · التجربة على الموبايل من الشبكة المحلية: allowedDevOrigins وعدم القدرة على الكتابة

Status: Done
Depends on: —
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** Ziad بيفتح الموقع من الموبايل على `192.168.1.8:3000` وبيحس إن الفورم مقفول ومش بيعرف يكتب. لوج السيرفر بيقول إن Next بيمنع موارد التطوير (`/_next/hmr` والخطوط) من العنوان ده. نثبت السبب بتجربة (هل الصفحة بتعمل hydration على العنوان ده؟)، ونضيف `allowedDevOrigins` في وضع التطوير بس لو ده السبب، من غير ما يأثر على الإنتاج.

**بيعتمد على:** —

## Implemented

- `allowedDevOrigins` from `getDevAllowedOrigins()`: empty in production; in dev reads `DEV_ALLOWED_ORIGINS` or defaults to `192.168.*.*`; documented in `.env.example`.

## Where

- `src/shared/config/dev-allowed-origins.ts` — origins
- `src/shared/config/dev-allowed-origins.test.ts` — tests
- `next.config.ts` — `allowedDevOrigins`
- `.env.example` — `DEV_ALLOWED_ORIGINS`

## Acceptance

- [x] الكتابة والدخول شغالين من الموبايل على الشبكة المحلية في وضع التطوير، ومفيش تغيير في سلوك الإنتاج — evidence: Notion result 2026-11-16; `dev-allowed-origins.test.ts`

## Notes

Notion record:

**النتيجة (2026-11-16):** اتنفّذت (بانتظار كوميت Ziad). السبب مثبّت بدليل: على `192.168.1.8:3000` الصفحة ما كانتش بتعمل hydration (الحقل فاضي والزر معطّل وWebSocket الـHMR مرفوض)، وعلى localhost بتشتغل. الإصلاح: `allowedDevOrigins` في `next.config.ts` من ملف جديد `src/shared/config/dev-allowed-origins.ts`؛ قائمة فاضية في الإنتاج، وفي التطوير بتقرأ `DEV_ALLOWED_ORIGINS` أو الافتراضي `192.168.*.*`، وموثّقة في `.env.example`. بعد الإصلاح الصفحة بتتفاعل وبتقبل الكتابة من الموبايل.

## Bugs

None recorded.
