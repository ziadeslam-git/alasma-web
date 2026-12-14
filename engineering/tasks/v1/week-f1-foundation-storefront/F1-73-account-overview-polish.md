# F1-73 · صفحة الحساب (نظرة عامة): محاذاة الحقول وحقل «مؤكد» الفاضي وإخفاء العناصر المؤجلة

Status: Done
Depends on: F1-72
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** لقطة Ziad لصفحة الحساب (المستخدم ziad): (1) القيم محاذاتها مش مع عناوينها: «الاسم» وقيمته على اليمين، لكن قيمة «البريد الإلكتروني» و«رقم الهاتف» على الشمال ومنفصلة عن عنوانها، (2) سطر «البريد الإلكتروني مؤكّد» بيظهر كعنوان من غير قيمة وقبل زر تسجيل الخروج مباشرة، (3) في القائمة الجانبية «المفضلة» و«تعديل البيانات» باهتين عليهم «قريباً»، (4) البطاقة فضية من جنبها ومش متوازنة. نصلح المحاذاة بشبكة عنوان/قيمة واحدة، ونشيل سطر «مؤكّد» لو ما لهوش قيمة من الـAPI أو نعرضه كشارة لو الـAPI بيرجّع حقلًا بهذا المعنى، ونخفي العنصرين المؤجلين بـ `whenSoon="hide"`.

**بيعتمد على:** مهمة 72 (آلية الإخفاء).

**خارج المهمة:** طلباتي وعناويني وتعديل البيانات (أسبوع 2).

## Implemented

- Email and phone values in `<bdi dir="ltr">` with one alignment; one definition list (label beside value from 760px); «مؤكد» badge from `emailConfirmed`; wishlist and profile edit hidden with `whenSoon="hide"`.

## Where

- `src/modules/account/components/account-profile.tsx` — profile rows (+ test)
- `src/modules/account/components/account-overview.tsx` — overview (+ test)
- `src/app/(dev)/dev/account/page.tsx` — preview
- `e2e/account-dev.spec.ts` — e2e

## Acceptance

- [x] الصفحة متوازنة على 360/768/1280، مفيش عنصر «قريباً»، ومفيش سطر بلا قيمة — evidence: Notion result 2026-11-17 (checked on `/dev/account`)

## Notes

- Real signed-in `/account` was not tried in this card (needs E2E customer env). `wishlist-heart` and `profile-edit` are live at HEAD.

Notion record:

**النتيجة (2026-11-17):** اتنفّذت (بانتظار كوميت Ziad). السبب: قيم البريد والهاتف كانت `dd dir="ltr"` فـ`text-align: start` زقّتها للشمال الفيزيائي؛ دلوقتي القيم داخل `bdi dir="ltr"` وكل الصفوف بنفس المحاذاة، وجدول تعريف واحد: العنوان جنب القيمة من 760px وفوقها تحت كده. الـDTO فيه `emailConfirmed` فبقى شارة «مؤكد» جنب الإيميل والصف اليتيم اتشال. «المفضلة» و«تعديل البيانات» اتخفوا بـ`whenSoon="hide"`. جربت سقف 720px ورجعت فيه لأن لقطة 1280 بيّنت نفس الشريط الفاضي. الاختبار على `/dev/account` (نفس المكونات) على 360/768/1280؛ صفحة `/account` الحقيقية مسجّل الدخول ما اتجرّبتش (محتاجة E2E*CUSTOMER*\*).

## Bugs

None recorded.
