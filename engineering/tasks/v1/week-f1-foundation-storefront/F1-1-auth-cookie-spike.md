# F1-1 · تجربة الدخول والتجديد والخروج على الـ API الحقيقي (Spike)

Status: Done
Depends on: —
Track: Wave 0 · Claude Code مع Ziad · متوسطة

## Required

**الهدف:** نثبت بالتجربة إن الدخول والتجديد والخروج بيشتغلوا مع الباك إند الحقيقي (cookie الـ refresh `alasma_rt` والـ Origin والـ rewrites) قبل ما نبني أي شاشة.

**بيعتمد على:** الباك إند مشغّل على جهاز Ziad.

**اللي هيتنفذ:**

1. تشغيل الـ API محلياً وNext بـ rewrite لـ `/api/v1`.
2. تجربة login (cookie HttpOnly) وrefresh وlogout بمتصفح حقيقي.
3. تسجيل النتايج في ADR-18 وفتح أي طلب دعم مطلوب في الباك إند.

**خارج المهمة:** أي شاشة.

**المراجع:** ADR-18، صفحة Open Questions.

## Implemented

- Spike record for ADR-18: refresh cookie `alasma_rt` (HttpOnly, Secure, SameSite=Lax, Path=/api/v1/auth), Mode A (same-origin proxy via Next rewrite of `/api/v1`) vs Mode B.
- Rewrite of `/api/v1/*` to the API origin, later extracted into `apiRewrites()` (see F1-52).

## Where

- `docs/spikes/f1-1-auth-cookie.md` — spike write-up: cookie attributes, modes, results
- `src/shared/config/api-rewrites.ts` — `/api/v1` rewrite to `API_ORIGIN` used by `next.config.ts`
- `next.config.ts` — wires the rewrites

## Acceptance

- [x] سيناريو دخول وتجديد وخروج كامل بمتصفح حقيقي — evidence: `docs/spikes/f1-1-auth-cookie.md`; later automated in `e2e/auth-real-api.spec.ts`

## Notes

- Old name (Notion): F1.1.

Notion record:

**النتيجة:** اتنفذت. الـ Spike كشف إن إعدادات SMTP الحقيقية كانت بتبعت إيميل فعلاً في Development، فاتفتحت مهمة الباك إند **S5** (الإيميل آمن افتراضياً في التطوير: ما يبعتش حقيقي إلا بمفتاح صريح، وإلا بيتسجل في اللوج). فترة سماح للـ refresh لو قفل التابات ما كفاش: مؤجّلة اختيارياً.

## Bugs

None recorded.
