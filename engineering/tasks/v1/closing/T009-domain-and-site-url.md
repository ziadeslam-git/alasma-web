# T009 · الدومين: Vercel domain وSITE_URL وCORS وsitemap/robots (C-4)

Status: Blocked Depends on: —

## What

From the plan, المرحلة C (جاهزية الإطلاق), row C-4:

- What: الدومين. Why: لسه ما اتشتراش.
- How: شراء ← Vercel domain ← `SITE_URL` ← CORS في الباك ← sitemap/robots.
- Location: Vercel + API config.
- Validation: refresh يشتغل على الدومين، SEO spec.

Current state in the plan (0): الفرونت على Vercel والـ API على MonsterASP. الدومين لسه ما اتشتراش. الكوكي: الـ refresh
شغال same-origin عن طريق rewrite `/api/v1/*` (اتأكد 2026-12-07). CORS بيقبل أصل الموقع. يعني مهمة 39 أغلبها خلص،
الناقص: الدومين وما بعده.

## Why

The site must run on its own domain with the cookie refresh, sitemap and robots working.

## How

1. Ziad buys the domain.
2. Add it in Vercel; set `SITE_URL`.
3. Backend CORS for the new origin (AlAsmaPro T006).
4. Check sitemap and robots; run the SEO spec.

## Acceptance Criteria

- [ ] Refresh works on the domain.
- [ ] The SEO spec passes.

## Blockers

- The domain is not bought (Ziad).
- Backend hosting steps (AlAsmaPro T006).

## Open Questions

None.

## Bugs

None recorded.
