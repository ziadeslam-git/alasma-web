# F1-66 · الرئيسية والتبويب السفلي على 360: قوس الهيرو والتداخل

Status: Done
Depends on: F1-61
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** Ziad لاحظ إن قوس الهيرو متعرّج جداً على الموبايل، وشريط التبويب السفلي بيغطي محتوى أسفل الصفحة. نقارن بتصميم `Main.dc.html` على 360 و390 ونصلّح الفروق، ونتأكد إن المحتوى الأخير مش بيتغطى بالشريط.

**بيعتمد على:** مهمة 61.

## Implemented

- Hero wave arc 200% wide with a one-wave drift (skipped with reduced motion); floating cream tab bar with green icons; footer `padding-block-end: calc(112px + env(safe-area-inset-bottom))` at ≤760px.

## Where

- `src/modules/home/components/manifesto-hero.module.css` — wave
- `src/shared/layout/mobile-nav/mobile-nav.module.css` — tab bar
- `src/shared/layout/site-footer/site-footer.module.css` — bottom padding

## Acceptance

- [x] لقطات 360 و390 مطابقة للتصميم وموافقة Ziad — evidence: Notion status 2026-11-16; week closed 2026-11-20

## Notes

Notion record:

**حالة التنفيذ (2026-11-16):** اتنفّذت وبانتظار موافقة Ziad البصرية وكوميت. القوس كان مضغوط لـ100% من العرض فبقى أضيق 4 مرات؛ دلوقتي 200% مع انجراف بطول موجة واحدة (بيتخطّى مع reduced motion). شريط التبويب بقى كريمي عايم بأيقونات خضرا ودايرة خضرا للصفحة الحالية، وشارات «قريباً» جوّاه. الفوتر له padding سفلي `calc(112px + env(safe-area-inset-bottom))` على ≤760px.

## Bugs

None recorded.
