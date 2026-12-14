# F1-37 · عرض HTML صفحات CMS بتنقية ثانية

Status: Done
Depends on: F1-26
Track: Wave 7 · Antigravity (Claude Sonnet 5.5) · متوسطة

## Required

**الهدف:** صفحات CMS اللي الأدمن بيكتبها بـ HTML تظهر بأمان وبتنسيق.

**بيعتمد على:** F1.16a وتثبيت `sanitize-html` و`@types/sanitize-html` (Ziad).

**اللي هيتنفذ:**

1. `src/modules/pages/sanitize-cms-html.ts` (للسيرفر بس): الوسوم p وbr وhr وh1 إلى h4 وul وol وli وstrong وb وem وi وu وblockquote وa وtable وthead وtbody وtr وth وtd. السمات: a: href وtitle، وth وtd: colspan وrowspan، وdir (ltr أو rtl أو auto) وlang (حروف وشرطة من 2 إلى 10) على أي وسم. بدون class وid وstyle وtarget وأي on\*. الروابط https وhttp وmailto وtel (ونسبي "/")، بدون javascript وdata وvbscript وروابط تبدأ بـ `//`. كل رابط يتحط له `rel="noopener noreferrer nofollow"`. مدخل أكبر من 200,000 حرف = فاضي. أي h1 في الجسم يتحوّل h2.
2. `src/modules/pages/components/cms-html.tsx` (Server Component): **المكان الوحيد** المسموح فيه `dangerouslySetInnerHTML`، وقاعدة ESLint بتمنعه في أي مكان تاني.
3. عرض الجسم في `PageView`: HTML منقّى؛ نص من غير وسوم يفضل فقرات.
4. CSS للعرض (tokens وخصائص منطقية وجدول بتمرير أفقي).
5. اختبارات XSS (script وonerror وjavascript بكل التنويعات وiframe وsvg وstyle وcomments وtarget وكيانات وإدخال ضخم) + snapshot لصفحة سياسة عادية + fixtures في `/dev/page-cms`.

**خارج المهمة:** محرر المحتوى (F3.6).

**المراجع:** قرار 19، رد الباك إند 2026-11-03.

## Implemented

- CMS body rendered as HTML after a second sanitising pass with `sanitize-html` (allow-list matching the backend Ganss.Xss list); `CmsHtml` is the only `dangerouslySetInnerHTML` outside JSON-LD.

## Where

- `src/modules/pages/sanitize-cms-html.ts` — sanitiser
- `src/modules/pages/sanitize-cms-html.test.tsx` — XSS tests
- `src/modules/pages/components/cms-html.tsx` — renderer
- `src/modules/pages/components/page-body.tsx` — body switch
- `src/app/(dev)/dev/page-cms/fixtures.json` — fixtures incl. XSS page
- `package.json` — `sanitize-html`, `@types/sanitize-html`

## Acceptance

- [x] الاختبارات (الوكيل بيشغّلها) والـ gates خضرا، وصفحة الـ XSS بتتعرض بأمان — evidence: `sanitize-cms-html.test.tsx`, `e2e/pages-dev.spec.ts`

## Notes

- Old name (Notion): CMS-HTML.
- Notion has no result block for this card; the week closing section records it as done (closing plan → task 37).

## Bugs

None recorded.
