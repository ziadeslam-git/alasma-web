# F1-74 · ترقية Next.js لآخر patch من 16.4 (تنبيه SecurityFatalError)

Status: Done
Depends on: F1-73, F1-67
Track: Wave 8 · Claude Code · متوسطة

## Required

**الهدف:** Next المثبّت (16.4.2) بيوقف `dev`/`build` أحياناً بـ `SecurityFatalError` وفي ناتجه تعليمات `next upgrade --agent=security`. التنبيه ميزة موثّقة (`experimental.agentUpgrade`) لكن نص الخطأ متتأكّدش من الوثائق. نقرأ release notes لآخر patch من 16.4.x ونرقّي بالطريقة العادية (`pnpm up`، مش `--agent`) بكامل الـgates، من غير تعطيل التذكيرات. القرار النهائي لـ Ziad.

**بيعتمد على:** مهمتا 73 و 67.

## Implemented

- Next.js 16.4.2 → 16.4.6 and `eslint-config-next` 16.4.6; React stays 19.3.1.

## Where

- `package.json` — versions
- `pnpm-lock.yaml` — lockfile

## Acceptance

- [x] الـgates كلها خضرا وe2e الكامل بالـAPI الحقيقي بدون فشل، ومفيش SecurityFatalError — evidence: Notion result 2026-11-17; `package.json` at HEAD

## Notes

Notion record:

**النتيجة (2026-11-17):** اتنفّذت (بانتظار كوميت Ziad لـ `package.json` و`pnpm-lock.yaml`). Next من 16.4.2 لـ **16.4.6** (آخر نسخة مستقرة من خط 16.4، مفيش 16.5+ مستقرة) و`eslint-config-next` بنفس النسخة، وReact ما تغيرش (19.3.1). `pnpm audit --prod`: كان فيه ثغرة متوسطة واحدة (GHSA-mfr8-8qww-v76h، `use cache` + `unstable_cache()`، مصلحة من 16.4.5)، وبقت «مفيش ثغرات». 16.4.5 بتصلح 7 ثغرات، منها ثغرتين منطبقتين علينا (تحسين الصور والـself-hosting). التغيير السلوكي الوحيد في 16.4.6: استجابات الـroute handlers بتتضغط تلقائياً. الـlockfile: محاولة `pnpm up` الأولى حركت ~900 سطر من حزم مش مطلوبة (منها `@emnapi` beta) فاتلغت، واتعملت تحديث النطاقات يدوياً + `pnpm install` فبقى التغيير 100 سطر من عائلة Next بس. الـgates خضرا (1021 وحدة، e2e 374، real-API 414 بدون فشل). تنبيه `SecurityFatalError` كان نص من `nudge.js` «نسختك متأثرة بثغرة معروفة»، وما ظهرش بعد الترقية (ملاحظة تشغيلة واحدة مش إثبات). ملحوظة: ملخص release notes اتقرأ عن طريق أداة تلخّص مش النص الأصلي.

## Bugs

None recorded.
