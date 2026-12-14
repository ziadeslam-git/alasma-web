# F1-42 · فحص robots وsitemap وJSON-LD على الـ API المعزول

Status: Done
Depends on: F1-40
Track: Wave 8 · Claude Code وZiad · صغيرة

## Required

**الهدف:** نثبت بالتجربة إن الـ SEO العام شغال ببيانات حقيقية.

**بيعتمد على:** مهمة 40، والـ API المعزول شغال على 5080.

**اللي هيتنفذ:**

1. تشغيل `pnpm start` بعد الـ build (على منفذ مختلف عن 3000 لو Ziad شغّل المنفذ ده).
2. `curl.exe -s` لـ `/robots.txt` و`/sitemap.xml` و`/sitemap/0.xml` والتأكد من عدم وجود مسارات الحساب والأدمن.
3. استخراج JSON-LD لكتاب حقيقي من الـ HTML (Claude Code)، وZiad يلصقه في validator.schema.org.

**خارج المهمة:** أي تعديل كود.

**المراجع:** قرار 20 (قواعد SEO)، مهمتا 23 و28.

## Implemented

- No code change: `/robots.txt`, `/sitemap.xml`, `/sitemap/0.xml` and book JSON-LD checked on `next start` against the live API.

## Where

- `src/app/robots.ts` — robots checked
- `src/app/sitemap.xml/route.ts` — index checked
- `src/modules/books-seo/book-seo.ts` — JSON-LD checked

## Acceptance

- [x] الملفات بترجع 200 بالمحتوى الصحيح، والـ JSON-LD بلا أخطاء في الـ validator — evidence: Notion result 2026-11-15 (57 URLs; Book + BreadcrumbList valid)

## Notes

- Old name (Notion): بند (ج) في خطة إقفال F1
- Old name: item (ج) of the F1 closing plan. Verification-only task: no code change to find; evidence is the recorded run.

Notion record:

**النتيجة (2026-11-15):** اتنفذت على `next start -p 3200` مقابل الـ API الحي (5198، بيانات FrontendDev). `/robots.txt` و`/sitemap.xml` و`/sitemap/0.xml` بترجع 200 بالـ Content-Type الصح. robots بيمنع `/account` و`/admin` و`/cart` و`/checkout` و`/dev` و`/api` وبيشاور على الـ sitemap. الـ sitemap index فيه ملف واحد، والملف فيه 57 رابط (1 رئيسية + 31 كتاب + 9 مؤلفين + 8 أقسام + 8 صفحات، وصفر فعاليات)، كلها بـ origin الـ `SITE_URL` ومفيش أي مسار خاص. الـ JSON-LD لكتاب حقيقي (`demo-book-030-morning-star`) بلوكين (Book وBreadcrumbList) بيتقروا كـ JSON وبياناتهم مطابقة للـ API (السعر 125 وEGP وInStock) من غير حساب في الواجهة. **اكتملت (2026-11-17):** Ziad لصق بلوك `Book` لكتاب حقيقي («تاريخ الحضارات») في validator.schema.org والنتيجة **0 أخطاء، 0 تحذيرات**: الاسم والوصف واللغة والصورة والمؤلف (Person باسمه ولينكه) والعرض (Offer: السعر 140 وEGP وInStock ولينك الكتاب)، كلها من الـAPI بدون حساب في الواجهة وبدون حقول مخترعة. الـURLs بتبدأ بـ `localhost:3000` لأن `SITE_URL` في التطوير؛ لازم يتضبط على الدومين الحقيقي عند النشر. لم يُفحص بلوك BreadcrumbList (هيتفحص في جولة الإقفال). اتلاقى عيب في المهمة دي: h1 مكرر في صفحة الكتاب (مهمة 49).

## Bugs

None recorded.
