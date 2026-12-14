# F1-84 · درج الموبايل ولمسات أخيرة قبل قفل الأسبوع الأول

Status: Done
Depends on: —
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** تسجيل خروج في درج الموبايل للمسجّل، إخفاء «حسابي» للضيف، كسر الإيميل في صفحة الحساب، ومضة الـskeleton في `/login`، أيقونة الجرس في الكمية المحدودة، ومراجعة اللوحات الـ58 اللي ما اتفتحتش (الموجّهة للعميل).

## Implemented

- Logout in the signed-in drawer (`MenuLogout`), guest drawer without «حسابي», email shown in `<bdi dir="ltr">` with `<wbr>`, `LoginForm` returns null when authenticated (no skeleton flash).

## Where

- `src/modules/account/components/menu-logout.tsx` — drawer logout (+ test)
- `src/modules/account/components/account-profile.tsx` — email display (+ test)
- `src/modules/account/components/guest-menu-links.tsx` — guest links (+ test)
- `src/modules/auth-screens/components/login-form.tsx` — no flash
- `src/app/(site)/layout.tsx` — menu wiring

## Acceptance

- [x] كل نقطة بلقطات قبل/بعد، الـgates، وموافقة Ziad النهائية — evidence: Notion result 2026-11-19; week closed 2026-11-20

## Notes

- At HEAD `GuestMenuLinks` is exported but not used by `src/app/(site)/layout.tsx`, which wires `AccountMenu`, `MenuAccountTile`, `MenuDashboardLink`, `MenuLogout`.

Notion record:

**النتيجة (2026-11-19):** اتنفّذت (بانتظار كوميت Ziad). (1) درج الموبايل للمسجّل: «حسابي» فوق و«تسجيل الخروج» مثبّت تحت (نفس `useAuth().logout`، slot جديد `menuFooter` ومكوّنات تابعة للـaccount module لأن الـshared ما يقدرش يستورد modules). (2) «حسابي» اتشالت من درج الضيف. (3) الإيميل في `<bdi dir="ltr">` مع `<wbr>` بعد @ والنقطة، و`overflow-wrap: break-word` كآخر حل (نسخة أولى أشد كانت بتخرج من الكارت على 768). (4) `/login` للمسجّل بيعرض لا شيء أثناء الـredirect (رفضنا cookie hint لأنه بيعمل hydration mismatch وقراءة cookie في layout)؛ حد: في hard load النموذج ممكن يظهر معطّل لحظة. (5) أيقونة الجرس اتشالت من الكمية المحدودة (كانت لـnotify-me المخفي). إضافة بسيطة: القايمة بتقفل لما تستخدم أي رابط أو الخروج. gates: 1068 unit، e2e بدون API 442/0 فشل، بالـAPI الحقيقي 519/0 فشل. عيوب اتلقطت لكن مش للأسبوع الأول (متابعة في أسبوع 2): صفحة checkout الفاضية للمسجّل فيها عنوان بس ومساحة فاضية على 768/1280 (مش متطابقة مع 360)، وredirect الـcart والـcheckout للدخول بدون رسالة سبب، ونصوص CMS المؤقتة (محتاجة محتوى من لوحة التحكم). 12 لوحة montage مش مفتوحة.

## Bugs

None recorded.
