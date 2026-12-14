# T032 · فورم المؤلف

Status: Done Depends on: — Track: V1 closing · 2026-12-13

## Required

From the plan "✅ فورم المؤلف ولوحة موظف دار النشر (2026-12-13)": فورم المؤلف: الصورة بتتختار قبل الحفظ، والظهور
متفعل افتراضيًا، والكلام التقني اتشال.
"✅ شغل الفرونت بعد تجربة الرفع": فورم المؤلف: خانات روابط السوشيال (رابط لكل موقع).

## Implemented

The photo is picked before save and uploaded after create; the page and house flags default on; one field per
social site.

## Where

- `src/modules/admin-taxonomy/components/author-form.tsx` — photo uploaded after create, `hasPage` and
  `isHouseAuthor` default true.
- `src/modules/admin-taxonomy/lib/author-form.ts` — social links.

## Acceptance

- [x] Photo before save, visible by default, social links — evidence: files above.

## Notes

Showing the links in the store is T008.

## Bugs

None recorded.
