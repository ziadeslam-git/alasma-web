# F1-80 · الخطوط: تقليل الملفات والـCLS والـLCP

Status: Done
Depends on: —
Track: Wave 8 · Claude Code · متوسطة

## Required

**الهدف:** تقليل 10–14 ملف خط لكل صفحة، ضبط `preload` و`adjustFontFallback`، وإنهاء CLS على `/authors` (0.412) وتحسين LCP الموبايل.

## Implemented

- Only IBM Plex Sans Arabic 400 and 700 (Arabic subset) are preloaded; other faces `preload: false`; metric-matched fallbacks.

## Where

- `src/shared/config/fonts.ts` — preload policy (comment cites Task 80)
- `src/styles/font-fallbacks.css` — fallback faces

## Acceptance

- [x] Lighthouse موبايل لكل صفحة قبل/بعد، CLS أقل من 0.1، والـgates — evidence: Notion result 2026-11-19

## Notes

Notion record:

**النتيجة (2026-11-19):** اتنفّذت (بانتظار كوميت Ziad). **تصحيح تشخيص مهمة 79:** الـCLS على `/authors` (0.412) وصفحة المؤلف (0.17) ما كانش من تبديل الخطوط: صور المؤلفين التجريبية بتشاور على picsum.photos والـproduction بيرفضها، فالـ`SafeImage` كان بيستبدل الصورة (180px) بـplaceholder (48px) فالكارت بيتقلّص من 272px لـ140px. الإصلاح: placeholder بيحتفظ بحجم الصورة (للصور بدون aspect ratio بس، لأن النسخة الأولى كسرت اختبار scroll-lock). الخطوط: preload لـPlex Arabic 400 و700 بس (بدل 10 ملفات في كل صفحة)، حذف الوزن 300 غير المستخدم، و`font-fallbacks.css` بمقاييس مقاسة من 853 نص عربي (ويندوز بس). نتايج Lighthouse موبايل (وسيط 3 تشغيلات، نفس الجهاز): LCP الهوم 5.4→3.9s، المؤلفين 4.7→3.2s، مؤلف 4.8→3.7s، كتاب 5.1→4.7s، قسم 4.8→3.8s. CLS أقل من 0.1 على كل الصفحات (desktop وmobile). العربي pixel-identical في الكتاب والمتجر والقسم. gates: 1057 unit، e2e بدون API 441/0 فشل، بالـAPI الحقيقي 516/0 فشل. حدود: الكتاب أقل تحسّناً؛ الـsplash هو الـLCP في معظم تشغيلات الهوم (ما اتلمسش). المؤلفين أطول عمداً لأن صور التجربة الفاشلة بتحتفظ بحجمها.

## Bugs

None recorded.
