# F2-94 · الباقات وتقديم المخطوطة

Status: Done Depends on: — Track: 🩷 E · ميزات العميل

## Required

**المنفّذ والحجم (Notion):** Claude Code · كبيرة

**الاسم القديم:** F2.11

**الهدف:** باقات النشر ونموذج تقديم مخطوطة (multipart) ومتابعة حالة الطلب.

**بيعتمد على:** Week 5 · **بيأثر على:** صفحة `/publish` وأعلام `publish-packages` و`manuscript-request`.

**الخطوات:**

1. تفعيل علم `publish-packages` وعرض الباقات.
2. نموذج تقديم المخطوطة (multipart).
3. متابعة حالة الطلب (بوابة القبول: رفع ملف حقيقي ومتابعة حالته).

**مكان التنفيذ:** مفتاح الميزة `publish-packages` · الاسم القديم: F2.11 (كان مهمة 19).

**بوابة القبول:** رفع ملف حقيقي ومتابعة حالته.

## Implemented

- `/publish`: `PublishView` بالباقات (`GET /packages`) وأنواع المخطوطات (`GET /manuscript-types`) و`RequestForm` multipart (`POST /package-requests`).
- `publish-packages` و`manuscript-request` live.

## Where

- `src/modules/publishing/api/publishing-api.ts` · `schemas/package-request-validation.ts` · `state/package-selection.ts`
- `src/modules/publishing/components/publish-view.tsx` · `package-card.tsx` · `request-form.tsx` · `package-cta.tsx`
- `src/app/(site)/publish/page.tsx`
- `src/modules/publishing/components/publish-page.test.tsx` · `api/publishing-api.test.ts` · `publishing-network.test.ts` · `schemas/package-request-validation.test.ts` — الاختبارات

## Acceptance

- [x] نموذج إرسال المخطوطة بكل حالاته — evidence: `publish-page.test.tsx`
- [ ] رفع ملف حقيقي ومتابعة حالته على API حقيقي — مش متشغّل (real-API عند Ziad)

## Notes

**النتيجة (2026-11-22):** صفحة `/publish` بالباقات ونموذج إرسال المخطوطة بكل حالاته، `publish-packages` و`manuscript-request` live. 24 مسار، 1353 اختبار.

**النتيجة (2026-11-22) ✅:** صفحة `/publish` بالباقات ونموذج إرسال المخطوطة بكل حالاته، والعلمان live. 24 مسار، 1353 اختبار.

## Bugs

None recorded.
