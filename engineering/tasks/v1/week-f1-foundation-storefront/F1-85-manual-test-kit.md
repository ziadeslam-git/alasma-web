# F1-85 · عُدّة اختبار يدوي لـZiad (تشغيل API معزول + الواجهة + مستخدم تجريبي)

Status: Done
Depends on: —
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** أوامر مجرّبة بسطر واحد لتشغيل الـAPI المعزول والواجهة على جهاز Ziad، وطريقة إنشاء مستخدم تجريبي مؤكّد، وقايمة تجربة يدوية قصيرة، وإيقافها.

## Implemented

- No repo change: scripts live outside the repo (`start-api.ps1`, `start-web.ps1`, `create-test-user.ps1`, `stop-all.ps1`).

## Where

- No repo files: the work ran outside the repo.

## Acceptance

- [x] الأوامر مجرّبة بالفعل من الوكيل، من غير أسرار في ملفات، ومن غير أي تعديل في الكود — evidence: Notion result 2026-11-19 (`git status` clean before and after)

## Notes

- Nothing to find in code by design. The repo later gained `docs/real-api-runbook.md` (real-API e2e, port 5391), which is a different tool.

Notion record:

**النتيجة (2026-11-19):** اتنفّذت واتجرّبت من الوكيل من أول لآخر (API وواجهة ومستخدم تجريبي مؤكّد وتسجيل دخول/خروج)، `git status` فاضي قبل وبعد. السكربتات خارج الريبو في `E:\captures\task85` (`start-api.ps1` و`start-web.ps1` و`create-test-user.ps1` و`stop-all.ps1`). الـAPI المعزول على منفذ 5400 والواجهة على 3000. حساب تجريبي (قيم مؤقتة): `<test-email>`. **ملاحظات مهمة:** (1) منفذ 5198 كان مشغّل عليه API قبل المهمة (غالباً API التطوير الأساسي، 6 كتب مقابل 30 في المعزول) والمهمة ما لمستهوش. (2) **طلب للباك إند / عيب في دليلهم:** تفضيض المتغيّرات في PowerShell بـ`$env:Smtp__UserName = ''` بيمسح المتغيّر، فالـAPI بيرجع لقيم Smtp وCloudinary الحقيقية من user-secrets، والحل أن الفاضي يتمرّر بـ`--Smtp:UserName=` في الـcommand line. أول تشغيل سجّل `<test-email>` وممكن الـAPI حاول يبعت بريد حقيقي (مش مؤكد) والمستخدم موجود غير مؤكد في القاعدة المعزولة (ما اتمسحش). المطلوب من الباك إند: تصحيح دليل `frontend-dev-setup.md`.

## Bugs

None recorded.
