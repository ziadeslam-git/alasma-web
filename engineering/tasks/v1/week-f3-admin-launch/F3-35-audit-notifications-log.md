# F3-35 · سجل التدقيق وسجل الإيميلات

Status: Done Depends on: F3-4 Track: 🟡 I · المستخدمين والنشر والتدقيق (Tier B)

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** المالك يشوف مين عمل إيه ومتى، والإيميلات اللي فشلت ويعيد إرسالها.

**العائد:** مساءلة وتشخيص.

**بتعتمد على:** 4 · **بتكلّم:** `GET /admin/audit-logs?userId&entity&action&from&to` (≤ 92 يوم) · `GET /admin/notifications-log?status&from&to` · `POST .../{id}/retry` (202) · **بتأثر على:** لا شيء.

**الصلاحية:** `Audit.View` (المالك).

**المعالجة:** `DateRangePicker` بحد 92 يوم. الإيميل مخفي جزئياً في الرد. إعادة الإرسال: 422 `notification_already_sent` `notification_not_retryable`، 409 `notification_queue_busy` ← رسالة. ⛔ تفاصيل القيم القديمة/الجديدة ما فيهاش API ← نعرض الملخص بس.

**الاختبارات:** MSW. المدى.

**خارج المهمة:** تفاصيل التدقيق (V2).

**سكرينات:** السجلين، 390.

## Implemented

- `/admin/audit-log`: `GET /admin/audit-logs` (≤ 92 يوم) و`GET /admin/notifications-log` وإعادة إرسال `POST /admin/notifications-log/{id}/retry`.

## Where

- `src/app/(admin)/admin/audit-log/`
- `src/modules/admin-audit-log/api/audit-api.ts` · `lib/log-view.ts` · `hooks/use-log.ts`
- `src/modules/admin-audit-log/components/admin-audit-log-page.tsx` · `log-columns.tsx` · `audit-details-dialog.tsx` · `audit-history.tsx`
- `src/modules/admin-audit-log/components/admin-audit-log.test.tsx` · `lib/log-view.test.ts` — الاختبارات
- `e2e/admin-audit-log.spec.ts` — e2e

## Acceptance

- [x] اختبارات الكارت — evidence: `admin-audit-log.test.tsx`, `log-view.test.ts`

## Notes

اتوسّع لاحقاً (شغل الإقفال، مش جزء من الكارت): `GET /admin/audit-logs/{id}` (كان ⛔ في الأسبوع) و`GET /admin/audit-logs/export`.

**النتيجة (2026-12-05):** ✅ منفّذة وبانتظار مراجعة Ziad. صفحة /admin/audit-log (Audit.View) بالفريم AdmAudit: عرضين في الـ URL (سجل التدقيق / سجل الإيميلات) من select في التولبار، فلتر الكيان والإجراء والفترة (حد 92 يوم: الـ picker بيمنع ويشرح، ورفض الـ API 400 له رسالة)، ترقيم. سجل الإيميلات: العنوان مخفي جزئياً زي ما وصل، الحالة بـ chip، إعادة الإرسال بتأكيد وبرسالة 202 «في الانتظار» ورسائل عربي خاصة لـ notification_already_sent و notification_not_retryable و notification_queue_busy و notification_not_found. الـ pills في كل صفحات الإعدادات بقت تفتح سجل التدقيق. ناقص من الـ API فبقى inert أو اتشال: زر التصدير، فلتر المستخدم (مفيش endpoint لقايمة الموظفين تحت Audit.View)، عمود التفاصيل (القيم القديمة/الجديدة) واتحط مكانه عنوان الشبكة. سجل الإيميلات مالوش فريم فاستخدم نفس جدول وتولبار فريم التدقيق. اختبارات: 20 وحدة + 18 e2e، والكل 2191 نجح. القياس عند 1280: اللوحة والتولبار والصفوف مطابقة للفريم في حدود 1px.

## Bugs

None recorded.
