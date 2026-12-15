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

## Change 2026-12-15 (owner decision)

After a successful create the form empties and stays on `/admin/authors/new` with the toast «تم حفظ المؤلف…», instead of
opening the edit page with the old values still in the fields (`author-form-pages.tsx`: the form is remounted with a
new key, so the fields, the picked photo and the unsaved-changes state all reset). Editing an existing author is
unchanged. Test: `admin-taxonomy.test.tsx`.

## Bugs

None recorded.
