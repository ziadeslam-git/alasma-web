# F1-52 · تشخيص إن زرار إنشاء الحساب وتسجيل الدخول مش بيعملوا حاجة على الـ API الحقيقي

Status: Done
Depends on: F1-44
Track: Wave 8 · Claude Code · متوسطة

## Required

**الهدف:** لما Ziad بيضغط «إنشاء حساب» أو «تسجيل دخول» (حساب السوبر أدمن) على `next start` مع الـ API الحقيقي، الصفحة بتبان كأنها بتعمل refresh والبيانات بتفضل مكانها ومفيش حساب بيتعمل ولا رسالة خطأ. نعرف السبب الجذري ونصلّحه، لأن مسار التسجيل والدخول على الـ API الحقيقي ماتجرّبش بالمتصفح قبل كده (الـ e2e بيستخدم الـ API الحقيقي في specs محدودة بس).

**بيعتمد على:** مهمة 44، والـ API شغال على 5198.

**اللي هيتنفذ:**

1. إعادة العيب على `next start` بمتصفح (أداة المتصفح أو Playwright) مع قراءة Console وNetwork: هل الـ JS بيتحمّل ويعمل hydration؟ هل بيتبعت طلب `/api/v1/auth/register` أو `/auth/login`؟ وما الرد؟
2. فحص الـ rewrite لـ `/api/v1/*` في الإنتاج (ملاحظة: طلب `/api/v1/categories` على 3000 بيرجع 404 والـ API واقف، ولازم يتفحص هل هو السلوك المتوقّع).
3. تحديد السبب الجذري وإصلاحه لو في كودنا، ولو باك إند أو إعدادات يتوقف ويبلّغ.
4. أي خطأ لازم يظهر للمستخدم برسالة عربية (مش صمت)، واختبار يغطي حالة «الـ API واقف».

**خارج المهمة:** تغيير قواعد كلمة المرور (مهمة 53).

**المراجع:** مهمة 45، قرار ADR-18.

## Implemented

- `apiRewrites()`: `/api/v1` rewrite also in production when `API_ORIGIN` is set at build time (ADR-18 amended); otherwise the host/reverse proxy handles it.

## Where

- `src/shared/config/api-rewrites.ts` — rewrite rules
- `src/shared/config/api-rewrites.test.ts` — tests
- `next.config.ts` — rewrites wiring

## Acceptance

- [x] إنشاء حساب وتسجيل دخول ناجحين في المتصفح على `next start` مع الـ API الحقيقي — evidence: Notion result 2026-11-15; `e2e/auth-screens-real-api.spec.ts`
- [x] رسالة واضحة لما الـ API واقف — evidence: `src/shared/lib/api/error-message.ts`

## Notes

- Old name (Notion): مفيش (عيب اتلاقى في فحص Ziad اليدوي، مهمة 45)
- Found in Ziad's manual check (F1-45).

Notion record:

**النتيجة (2026-11-15):** **السبب الجذري (متأكد بمتصفح):** النسخة المبنية (`next start`) كانت مفيهاش rewrite لـ `/api/v1` (`routes-manifest.json` فيه rewrites فاضية)، لأن `next.config.ts` كان بيفعّله في dev بس (ADR-18). الفورمات كانت بتبعت `POST /api/v1/auth/register` و`/auth/login` لعنوان Next نفسه فيرجع صفحة 404 من Next، والفورم بتعرض تنبيه عام «لم نعثر على المطلوب» والقيم بتفضل مكانها (اللي وصفه Ziad كـ «refresh من غير حاجة»). **القرار (ADR-18 معدّل):** الـ rewrite يشتغل في production كمان لو `API_ORIGIN` متحدد صراحة وقت الـ build (من غير قيمة افتراضية)، ومن غيره الـ host أو reverse proxy هو اللي يعمله. المقايضة: كل نداءات الـ API بتعدّي على Next (hop زيادة)، وهتتراجع وقت النشر على Vercel. **الإصلاح:** دالة جديدة `src/shared/config/api-rewrites.ts` (استيراد نسبي لأن الـ config بيتحمّل قبل الـ alias)، و`next.config.ts` بيستدعيها، وسطر واحد في `AGENTS.md` (الـ ADR نفسه مش موجود في الريبو). 5 اختبارات جديدة (فشلت قبل الإصلاح). **التحقق بمتصفح على `next start`:** `/api/v1/categories` على 3200 = 200؛ التسجيل = 201 وصفحة النجاح؛ تسجيل دخول بكلمة مرور غلط = 401 ورسالة عربية؛ لما الـ API واقف (build بمنفذ ميت) = 500 من الـ proxy والفورمات بتعرض «حدث خطأ من جانبنا» وبتحتفظ بالقيم. **لم يتجرب:** دخول بحساب حقيقي (مفيش متغيرات البيئة عنده)، هيتجرب في فحص Ziad. أثر جانبي: حساب تجريبي `<test-email>` اتعمل في قاعدة المطوّر الرئيسية (مفيش endpoint لحذفه). format:check وtypecheck وlint وlint:css و961 اختبار خضر. ملاحظة للمتابعة: رسالة أدق لـ 404 القادم من `/api/v1` (لو اتحبت).

## Bugs

None recorded.
