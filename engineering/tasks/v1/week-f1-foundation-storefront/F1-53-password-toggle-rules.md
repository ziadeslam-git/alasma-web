# F1-53 · زر إظهار كلمة المرور وقائمة شروطها الحية

Status: Done
Depends on: F1-52
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** حقل كلمة المرور في التسجيل والدخول وإعادة التعيين فيه زرّ «إظهار/إخفاء» (عين) بـ aria-pressed ونص عربي، وقائمة شروط حية تتعلّم من الكتابة (10 خانات، حرف كبير، حرف صغير، رقم). القواعد نفسها مش بتتغيّر لأنها سياسة الباك إند (Identity: 10 خانات + كبير + صغير + رقم).

**بيعتمد على:** مهمة 52.

**خارج المهمة:** تغيير قواعد كلمة المرور (طلب للباك إند لو Ziad قرّر).

**المراجع:** مهمة 45.

## Implemented

- `PasswordInput` with a real eye button (`type="button"`, `aria-pressed`, changing Arabic label) in 5 fields; live 4-rule list in register and reset (`PasswordRequirements`, only the summary is `aria-live`); one source of rules `passwordRuleChecks` in `validation.ts` (`PASSWORD_MIN_LENGTH` 10).

## Where

- `src/modules/auth-screens/components/password-input.tsx` — eye toggle (+ test)
- `src/modules/auth-screens/components/password-requirements.tsx` — live rules (+ test)
- `src/modules/auth-screens/components/new-password-field.tsx` — field + rules
- `src/modules/auth-screens/validation.ts` — rules
- `e2e/password-field.spec.ts` — e2e

## Acceptance

- [x] زر العين موجود في الحقول المعنية، وقائمة الشروط بتتحدّث لحظياً، وaxe نضيف، والاختبارات خضر — evidence: `password-input.test.tsx`, `password-requirements.test.tsx`, `e2e/password-field.spec.ts`

## Notes

- Old name (Notion): مفيش (ملاحظة في فحص Ziad اليدوي)

Notion record:

**النتيجة:** اتنفّذت. زر عين حقيقي (type=button، aria-pressed، نص عربي متغيّر) في 5 حقول (تسجيل ×2، دخول، إعادة تعيين ×2)، وقائمة 4 شروط حية في التسجيل وإعادة التعيين (الملخص بس هو الـ aria-live)، ومصدر واحد للقواعد في validation.ts (passwordRuleChecks) من غير تغيير قواعد. حذف مفتاح passwordHint القديم. الاختبارات: 135 ملف / 980 اختبار، e2e 27 نجاح على 360/768/1280، format/typecheck/lint/lint:css نضاف. **قرارات:** مفيش أيقونة eye-off في design/site.css (read-only) فاستُخدمت eye مع شرطة CSS (أيقونة حقيقية = طلب تصميم)؛ aria-pressed + تسمية متغيّرة ممكن يتكرر نطقهما (ممكن نشيل واحد لاحقاً)؛ زرّا الحقلين في النموذجين لهم نفس الاسم المتاح. تعديل تأكيدين: register-form.test (قائمة بدل التلميح القديم) وlogin-form.test (selector: 'input').

## Bugs

None recorded.
