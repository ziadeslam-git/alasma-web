# F1-9 · ملف features.ts ومكوّن «قريباً»

Status: Done
Depends on: F1-7
Track: Wave 2 · Codex · صغيرة

## Required

**الهدف:** قاعدة «قريباً» في مكان واحد.

**بيعتمد على:** F1.7a

**اللي هيتنفذ:**

1. `src/shared/config/features.ts`: مفاتيح بحالة live أو soon أو hidden.
2. `FeatureGate` و`Soon`: عنصر مطفي وغير مفعّل بعلامة «قريباً»، من غير رابط ولا نداء API.

## Implemented

- `features.ts`: `FeatureState` = `live | soon | hidden` per key.
- `Soon` badge, `FeatureGate` (`whenSoon`: `badge` or `hide`), `FeatureLink`, `SoonCheckbox`.

## Where

- `src/shared/config/features.ts` — feature states
- `src/shared/config/features.test.ts` — state tests
- `src/shared/ui/soon/soon.tsx` — Soon, FeatureGate
- `src/shared/ui/soon/feature-link.tsx` — FeatureLink
- `src/shared/ui/soon/soon-checkbox.tsx` — SoonCheckbox
- `src/shared/ui/soon/soon.test.tsx` — tests per state

## Acceptance

- [x] اختبار لكل حالة — evidence: `src/shared/ui/soon/soon.test.tsx`, `src/shared/config/features.test.ts`

## Notes

- Old name (Notion): F1.7c.
- Many keys changed state later (e.g. `wishlist-heart`, `buy-now`, `checkout-flow`, `account-area`, `publish-packages`, `resend-confirmation`, `profile-edit` are `live` at HEAD; `quick-view` is `hidden`). `whenSoon="hide"` was added by F1-72/F1-78.

Notion record:

**النتيجة:** اتنفذت. اتضاف بعدها `FeatureLink` (UI1). الحالة الحالية: `catalog-authors` و`catalog-categories` و`catalog-categories-index` و`static-pages` و`cart-page` = live؛ `account-area` و`checkout-flow` و`wishlist-heart` و`publish-packages` و`profile-edit` و`pay-online-gateway` = soon؛ `quick-view` = hidden (مش في V1). ربط أعلام الزوار بـ `/feature-flags/enabled` = مهمة T7.

## Bugs

None recorded.
