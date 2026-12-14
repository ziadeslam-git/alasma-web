# F1-12 · مزوّد الجلسة (AuthProvider)

Status: Done
Depends on: F1-1, F1-5
Track: Wave 4 · Claude Code (والكود ومعاه اختبارات) · كبيرة

## Required

**الهدف:** جلسة المستخدم في كل الموقع من غير ما التوكن يتخزّن في storage.

**بيعتمد على:** F1.1 وF1.5

**اللي هيتنفذ:**

1. `AuthProvider` و`useAuth`: التوكن في الذاكرة، و`/auth/refresh` ثم `/me` عند التحميل.
2. `refresh-coordinator`: single-flight مع Web Locks وBroadcastChannel (تابات متعددة).
3. `use-proactive-refresh` وsession-store.
4. تسجيل الخروج بيمسح الحالة في كل التابات.

**خارج المهمة:** شاشات الدخول (F1.10) و`RequireAuth` (F2).

**المراجع:** ADR-18.

## Implemented

- `AuthProvider` + `useAuth`: access token in memory only, session restored by refresh on load.
- Single-flight refresh across tabs (`navigator.locks`) + `BroadcastChannel` sync; proactive refresh before expiry; 401 → one refresh then logout.
- `RequireAuth` guard; auth API (`/auth/login`, `/auth/refresh`, `/auth/logout`, ...).

## Where

- `src/modules/auth/components/auth-provider.tsx` — provider (+ test)
- `src/modules/auth/hooks/use-auth.ts` — hook
- `src/modules/auth/hooks/use-proactive-refresh.ts` — proactive refresh (+ test)
- `src/modules/auth/session/refresh-coordinator.ts` — cross-tab single flight (+ test)
- `src/modules/auth/session/auth-channel.ts` — BroadcastChannel
- `src/modules/auth/session/session-store.ts` — in-memory store (+ test)
- `src/modules/auth/session/auth-session.ts` — session helpers
- `src/modules/auth/api/auth-api.ts` — auth calls (+ tests)
- `src/modules/auth/api/storefront-refresh.ts` — refresh for storefront calls (+ test)
- `src/modules/auth/components/require-auth.tsx` — guard (+ test)
- `e2e/auth-real-api.spec.ts` — real-API integration

## Acceptance

- [x] اختبار تكامل حقيقي ضد الـ API (مش MSW بس) — evidence: `e2e/auth-real-api.spec.ts`, `src/modules/auth/api/auth-api-network.test.ts`

## Notes

- Old name (Notion): F1.9.
- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**النتيجة:** اتنفذت وأثبتناها بمتصفح حقيقي على تابين متزامنين. spec الـ auth الحقيقي 7 من 7 ✅ (`auth-real-api.spec.ts`). قواعد: الإيميل غير المؤكد بيدخل بنجاح (200) والتوكن فيه `email_verified=false`، والفرونت بيعمل refresh إجباري بعد `confirm-email`. في F1.13a اتحوّل `expiresAt` بـ `String(...)` لأن الـ OpenAPI كان ناقصه `type: string`، واتشال في T1b بعد مزامنة `638db3e` (التواريخ بقت string). **متابعة:** `useAuth().user.emailConfirmed` ممكن يفضل قديم بعد الـ refresh لأن الـ provider ما بيقرأش `/me` تاني: مهمة صغيرة (تتأكد في F2).

## Bugs

None recorded.
