# F3-37 · تنضيف بيانات الاختبار

Status: Done Depends on: — Track: ⚪ J · جاهزية الإطلاق

## Required

**المنفّذ والحجم (Notion):** Claude Code + Ziad · صغيرة

**الهدف:** مفيش أثر لبيانات تجريبية في الإنتاج (كود 246810، `«إيميل الحساب التجريبي»`، بيانات بحث، `/_blob/`).

**المعالجة:** قايمة مراجعة + بحث في الريبو عن القيم دي. أي حذف من DB بتأكيد Ziad الصريح. ما نلمسش الـ DB الرئيسية.

## Implemented

- مفيش تعديل كود. كل صفحات `(dev)` (25 صفحة) فيها حارس `NODE_ENV === 'production'` ← 404.
- هوستات الصور التجريبية من `getDevImageHosts()` بتتشال في production.

## Where

- `src/app/(dev)/dev/*/page.tsx` — حارس `NODE_ENV`
- `src/shared/config/dev-image-hosts.ts` · `next.config.ts`
- `src/app/(dev)/dev/dev-routes.test.ts` · `src/shared/config/dev-image-hosts.test.ts` — الاختبارات

## Acceptance

- [x] بحث الريبو عن القيم التجريبية = صفر في الملفات المتتبّعة — evidence: Notion (2026-12-06، `git grep`)
- [ ] البيانات التجريبية داخل قاعدة الإنتاج/الـ Staging — عند Ziad، أي حذف بتأكيده

## Notes

ملاحظة نشر لـ F3-39: `SITE_URL` و`API_ORIGIN` لو ما اتحددوش في production بيرجعوا لـ localhost مع تحذير في اللوج.

**النتيجة (2026-12-06):** جزء الريبو خلص بدون تعديل كود. `git grep` على `246810` و`«إيميل الحساب التجريبي»` و`_blob` = صفر نتائج في الملفات المتتبّعة (خارج `design/`). كل صفحات `(dev)` (25) مقفولة بـ `NODE_ENV === 'production'` ← 404، وهوستات الصور التجريبية (picsum) بتتشال في production، و`.env.local` مستبعد من git، ولا `console.log` ولا أسرار hardcoded في `src`. ملاحظة نشر للمهمة 39: `SITE_URL` و`API_ORIGIN` لو ما اتحددوش في production بيرجعوا لـ localhost (فيه تحذير في اللوج). **مفتوح عند Ziad:** أي بيانات تجريبية فعلية داخل قاعدة بيانات الإنتاج/الـ Staging (كود 246810 والحساب القديم وملفات `/_blob/`)، بتتراجع من الأدمن أو بتأكيدك قبل أي حذف.

## Bugs

None recorded.
