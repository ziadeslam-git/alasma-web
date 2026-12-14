# F3-44 · تحديث الصفحات العامة بعد تغييرات الأدمن (مهمة 68 القديمة)

Status: Done Depends on: — Track: ➕ متابعات بعد J

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** تعديل الأدمن يظهر في المتجر على طول.

## Implemented

- `nextFetch` بيمرّر `next: { revalidate, tags }` لـ Next.
- `storefrontRefresh.onResponse`: بعد أي كتابة ناجحة من الداشبورد بينادي `POST /revalidate` بتوكن الموظف.
- `POST /revalidate`: بيتأكد من `GET /me` و`hasStaffRole`، وبعدين `revalidateTag(tag, { expire: 0 })` للـ tags من `getStorefrontTags`.

## Where

- `src/app/revalidate/route.ts`
- `src/modules/auth/api/storefront-refresh.ts` · `auth-client.ts`
- `src/shared/lib/revalidation/storefront-tags.ts`
- `src/shared/lib/api/next-options.ts`
- `src/app/revalidate/route.test.ts` · `src/shared/lib/api/server-client.test.ts` — الاختبارات

## Acceptance

- [x] تعديل الأدمن بيمسح كاش البيانات المتأثرة — evidence: `route.test.ts`
- [ ] تأكيد على الموقع المنشور — فاضل (Notion)

## Notes

هي مهمة 68 القديمة (F1).

**النتيجة (2026-12-07):** السبب إن `nextFetch` ما كانش بيوصل لـNext (لا كاش ولا tags). اتصلح، وبعد أي حفظ ناجح من الداشبورد بيتنادى `POST /revalidate` اللي بيتأكد من توكن الموظف من الـAPI من غير سر مشترك، ويمسح كاش البيانات المتأثرة. اتجرب على build حقيقي بـAPI وهمي. unit 2216 نجح، e2e 961 نجح و443 متخطي (real-API). اتعمل لها commit (main مساوي origin). فاضل تأكيد على الموقع المنشور.

## Bugs

None recorded.
