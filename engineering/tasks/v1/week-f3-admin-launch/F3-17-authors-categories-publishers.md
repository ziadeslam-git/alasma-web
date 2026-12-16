# F3-17 · المؤلفون والأقسام والناشرون

Status: Done Depends on: F3-4, F3-6, F3-7 Track: 🟣 D · الكتالوج

## Required

**المنفّذ والحجم (Notion):** Claude Code · كبيرة

**الهدف:** إدارة الجداول المرجعية الثلاثة بنمط موحّد.

**العائد:** تصنيف سليم للكتالوج وصفحات مؤلفين.

**بتعتمد على:** 4 و6 و7 · **بتكلّم:** CRUD `/admin/authors` (+ photo) · `/admin/categories` (+ reorder) · `/admin/publishers` · **بتأثر على:** فورم الكتاب، صفحات المؤلفين العامة.

**المدخلات:** مؤلف: الاسم، النبذة، `isHouseAuthor`، `userId` اختياري/`unlinkUser`، صورة. قسم: الاسم، الأب. ناشر: الاسم، `isOwn`.

**المخرجات:** قوايم + فورمات. جسم JSON **بدون slug أو روابط صور أو rowVersion** (آخر كتابة تكسب).

**الصلاحيات:** `Authors.Manage` / `Categories.Manage` / `Publishers.Manage` (المالك). الحذف أيضاً.

**أماكن الملفات:** `src/app/(admin)/admin/{authors,categories,publishers}/*` · `src/modules/admin-taxonomy/*`.

**المعالجة:**

1. **مفيش GET بالرقم للقسم والناشر** ← الفورم يتعبى من صف القايمة (قرار 17). المؤلف له GET.
2. الأقسام شجرة: `reorder` بـ `{parentId, categoryIds}` بكل الأقسام تحت نفس الأب. دوران الشجرة ← 422 `categories_parent_cycle`.
3. الحذف: 409 لو مرتبط (`authors_has_books`، قسم فيه أبناء أو كتب، ناشر له كتب) ← رسالة بالسبب. ناشر واحد فقط `isOwn` (409 `publishers_own_taken`).
4. صورة المؤلف: `POST /admin/authors/{id}/photo` منفصلة.
5. تحذير "آخر كتابة تكسب" صغير في الفورم.
6. ⚠️ ناشرين غير موجودة في التصميم: نبنيها بنفس نمط المؤلفين ونسجل الفرق (قرار 24).

**الاختبارات:** MSW CRUD والـ 409/422. اختبار بناء `reorder`. e2e.

**خارج المهمة:** صور للأقسام والناشرين (الباك ما بيدعمهاش).

**سكرينات:** الثلاث شاشات، شجرة الأقسام، حوار حذف مرتبط، 390.

## Implemented

- المؤلفون: قايمة ونموذج وصورة (`POST /admin/authors/{id}/photo`) وروابط اجتماعية.
- الأقسام: شجرة (`category-tree.ts`) وترتيب `PUT /admin/categories/reorder` ونموذج جانبي.
- الناشرون: قايمة ونموذج جانبي على `/admin/publishers`.

## Where

- `src/app/(admin)/admin/authors/` · `categories/` · `publishers/`
- `src/modules/admin-taxonomy/api/authors-api.ts` · `categories-api.ts` · `publishers-api.ts`
- `src/modules/admin-taxonomy/components/authors-page.tsx` · `author-form.tsx` · `author-photo-card.tsx` · `categories-page.tsx` · `category-form.tsx` · `publishers-page.tsx` · `publisher-form.tsx` · `taxonomy-sub-nav.tsx`
- `src/modules/admin-taxonomy/components/admin-taxonomy.test.tsx` · `lib/category-tree.test.ts` · `lib/social-links.test.ts` — الاختبارات
- `e2e/admin-taxonomy.spec.ts` — e2e

## Acceptance

- [x] MSW CRUD و409 و422 — evidence: `admin-taxonomy.test.tsx`
- [x] بناء `reorder` — evidence: `category-tree.test.ts`
- [x] e2e — evidence: `e2e/admin-taxonomy.spec.ts`

## Notes

**النتيجة (2026-11-29):** اتنفذت. المؤلفون (قايمة + نموذج + صورة + ربط/فك حساب)، الأقسام (شجرة + ترتيب بالأسهم + نموذج جانبي)، الناشرون (قايمة + نموذج جانبي). 22 اختبار وحدة + 12 e2e جداد، الحزمة كلها خضرا، الصور week3/task17. نواقص للباك: عدد الحساب المربوط في القايمة، رابط القسم (slug) للتعديل، فلتر المحذوفين.

## Change 2026-12-16 (owner decisions, backend T035)

- Categories page: parent rows have a 44px chevron button (`aria-expanded`, focus-visible), collapsed by default, with
  the child count in the name, e.g. «روايات (8)». Saving a child opens its parent. Collapse is admin only.
- The parent box lists only root categories; a category that has children gets the box locked with a hint. The tree is
  two levels. API 422 `categories_parent_not_root` and `categories_has_children_cannot_nest` have Arabic texts in
  `apiErrors.adminCodes`.
- Not done: the brief asked for "search auto-expands the parent of a match", but this page has no search box, so there
  is nothing to wire. Ask if a search is wanted.
- Tests: `category-tree.test.ts`, `admin-taxonomy.test.tsx`, `e2e/admin-taxonomy.spec.ts`.

## Change 2026-12-16 (tree look, owner request)

Open children get a soft green band and a tree line: the parent's chevron sits in a ring, a line runs down from it with
an elbow into each child's name (`taxonomy.module.css`, desktop; the phone card keeps the band and drops the line).
`DataTable` got an optional `getRowClassName` prop for this.

## Bugs

- 2026-12-07 · صفحة المؤلفين بتقول «مفيش نتائج» → cause: غالباً اللقطة اتاخدت قبل ما أول مؤلف يتضاف (القايمة فاضية، مش بحث) → fix: F3-43 خلّى نص الحالة الفاضية «مفيش بيانات لسه» بدل «مفيش نتائج» (`src/modules/admin-taxonomy/components/authors-page.tsx`) · status: Fixed
