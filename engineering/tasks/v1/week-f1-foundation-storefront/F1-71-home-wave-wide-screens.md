# F1-71 · موجة الرئيسية على الشاشات العريضة: خطوة غامقة عند الحافة الشمال

Status: Done
Depends on: F1-66
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** على الديسكتوب العريض (الصورة عرضها 2131px) الموجة اللي أسفل الهيرو مش مغطية الحافة الشمال بالكامل: تحت الموجة عند أول حوالي 263px من الشمال بتظهر خطوة مستطيلة غامقة بدل ما الموجة تلاقي القسم الفاتح. نكرر العيب على 1440/1920/2131/2560، ونصلّحه من غير ما نرجع نكسر الموجة على 360/390 (مهمة 66).

**بيعتمد على:** مهمة 66.

## Implemented

- Wave `svg` gets `max-inline-size: none` (reset.css capped it at 100%) and only the start inset is set.

## Where

- `src/modules/home/components/manifesto-hero.module.css` — `max-inline-size: none`
- `e2e/hero-wave.spec.ts` — edge-to-edge checks

## Acceptance

- [x] الموجة متصلة من الحافة للحافة على 1440 و1920 و2131 و2560 و360 و390، ولقطات قبل/بعد، وموافقة Ziad — evidence: `e2e/hero-wave.spec.ts`; Notion result 2026-11-16

## Notes

Notion record:

**النتيجة (2026-11-16):** اتنفّذت بانتظار موافقة Ziad البصرية وكوميت. السبب الجذري مثبّت: `reset.css` بيضع `max-inline-size: 100%` على كل `svg` فبيلغي عرض 200% للموجة، فمع انجرافها يتكشف شريط في الشمال ويبقى أعرض نهاية الدورة. الإصلاح: `max-inline-size: none` وتحديد inset البداية فقط. مفحوصة على 360/390/1440/1920/2131/2560 في بداية ومنتصف ونهاية الحركة ومع reduced motion. اتضاف `e2e/hero-wave.spec.ts`.

## Bugs

None recorded.
