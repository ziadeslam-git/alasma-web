# F3-25 · صندوق التنبيهات

Status: Done Depends on: F3-11, F3-4 Track: 🟤 G · التحكم: صلاحيات وتنبيهات وفلاجات

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** المالك يشوف التنبيهات اللي رفعها الأدمن ويقفلها بملاحظة حل.

**العائد:** مفيش مشكلة تتنسي.

**بتعتمد على:** 11 و4 · **بتكلّم:** `GET /admin/alerts?status=Open|Resolved` · `GET /admin/alerts/{id}` · `PATCH /{id}/resolve {resolutionNote}` · **بتأثر على:** `openAlertsCount` وعدّاد الداشبورد.

**المدخلات:** فلتر `status` (افتراضي Open). `resolutionNote`.

**المخرجات:** النوع، الرسالة، الطلب (رابط)، من رفعه، متى، حالة، ملاحظة الحل.

**الصلاحيات:** `Alerts.View` و`Alerts.Resolve` (المالك فقط). فلاج `Orders.Alerts`.

**أماكن الملفات:** `src/app/(admin)/admin/alerts/*` · `src/modules/admin-alerts/*`.

**المعالجة:**

1. 422 `alert_already_resolved` ← رسالة وتحديث. 404 ← رسالة.
2. حل بتأكيد وملاحظة إجبارية (نقترح ذلك في الـ UI).
3. بعد الحل ← invalidate للعدّادات.
4. الأدمن ما يشوفش الصفحة (الصلاحية).

**الاختبارات:** MSW. اختبار الفلتر. اختبار الحل المزدوج.

**خارج المهمة:** إشعارات لحظية.

**سكرينات:** مفتوحة، محلولة، حوار الحل، 390.

## Implemented

- `/admin/alerts`: فلتر الحالة (مفتوح افتراضياً) من `GET /admin/alerts`، وحل بملاحظة إجبارية `PATCH /admin/alerts/{id}/resolve`، ورابط للطلب.

## Where

- `src/app/(admin)/admin/alerts/`
- `src/modules/admin-alerts/api/alerts-api.ts` · `hooks/use-alerts.ts`
- `src/modules/admin-alerts/components/alerts-page.tsx` · `alerts-sub-nav.tsx`
- `src/modules/admin-alerts/components/admin-alerts.test.tsx` — الاختبارات
- `e2e/admin-alerts.spec.ts` — e2e

## Acceptance

- [x] MSW والفلتر والحل المزدوج — evidence: `admin-alerts.test.tsx`

## Notes

`GET /admin/alerts/{id}` المذكور في الكارت مش مستخدم في `alerts-api.ts`.

**النتيجة (2026-12-03):** ✅ تم، فاضل مراجعة الزوز. صفحة /admin/alerts بفلتر الحالة (مفتوح افتراضيًا)، حل بملاحظة إجبارية، رابط للطلب، و422/404 برسائل. البحث وفلتر النوع قريباً (الـ API مفيهوش). اختبارات: 8 جديدة، 1986 وحدة مرتين، e2e 740 نجح.

## Bugs

None recorded.
