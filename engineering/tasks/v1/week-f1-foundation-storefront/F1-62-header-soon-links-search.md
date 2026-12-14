# F1-62 · الهيدر: روابط «قريباً» وقطع نص البحث

Status: Done
Depends on: —
Track: Wave 8 · Claude Code وZiad · صغيرة

## Required

**الهدف:** الهيدر زحمة بروابط باهتة عليها «قريباً» فوق كل رابط (الأكثر مبيعاً، العروض، الأحداث، باقات النشر). القرار (Ziad وافق على توصيتي، 2026-11-16): نشيلها من الهيدر ونسيبها في الفوتر. السبب: رابط باهت بيوحّي بصفحة مش موجودة وبيزحم الهيدر، والفوتر مكان طبيعي لـ«قريباً». البديل المرفوض: نسيبها باهتة (زحمة بصرية)، أو نعمل لها صفحات فاضية (بيانات الباك مش مسلّمة). كمان نتأكد من قطع نص صندوق البحث على العروض 760–1000px ونصلّحه لو موجود.

**بيعتمد على:** —

## Implemented

- `whenSoon="hide"` option in `FeatureGate` / `FeatureLink`; best sellers, offers, events and publishing packages removed from header and mobile menu; footer keeps Soon labels.

## Where

- `src/shared/ui/soon/soon.tsx` — `whenSoon`
- `src/shared/ui/soon/feature-link.tsx` — `whenSoon`
- `src/shared/layout/site-header/site-header.tsx` — header links

## Acceptance

- [x] الهيدر نظيف على 1280 و768 و360، والفوتر لسه فيه «قريباً»، وموافقة Ziad — evidence: Notion result 2026-11-16; week closed 2026-11-20

## Notes

- Several of these links are live at HEAD (later weeks).

Notion record:

**النتيجة (2026-11-16):** اتنفّذت بانتظار موافقة Ziad البصرية وكوميت. الآلية: خيار جديد `whenSoon="hide"` في `FeatureGate`/`FeatureLink`، الميزة في حالة soon بترجّع لا شيء، ومفيش تغيير في `features.ts`. اتشالت الأكثر مبيعاً والعروض والأحداث وباقات النشر من الهيدر وقائمة الموبايل، والفوتر لسه فيه «قريباً». قطع placeholder البحث كان حقيقي على 1280 واتصلّح بشل الروابط، وعلى 760–1000 الهيدر بيعرض أيقونة بحث فمفيش قطع. متروك: قلب الهيدر لسه «قريباً» (اتفتح له مهمة 72).

## Bugs

None recorded.
