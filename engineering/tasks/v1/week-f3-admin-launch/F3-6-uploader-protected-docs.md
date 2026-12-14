# F3-6 · ImageUploader + فتح المستندات المطبوعة والروابط الموقّعة

Status: Done Depends on: F3-3 Track: 🟢 B · مكونات مشتركة

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** رفع الصور (غلاف، صور معاينة، صورة مؤلف، بانر، فعالية) وفتح المستندات المحمية (فاتورة، إيصال، بوليصة، تقرير) والروابط الموقّعة بأمان.

**العائد:** كل الشاشات اللي فيها ملفات بتستخدم نفس المسار الآمن.

**بتعتمد على:** 3 · **بتأثر على:** الكتب، المؤلفين، البانرات، الفعاليات، الطلبات، المدفوعات، التقارير، المخطوطات.

**المدخلات:** ملف (jpg/png/webp ≤ حد الباك)، أو endpoint محمي يرجّع HTML أو `{url, expiresAt}`.

**المخرجات:** `ImageUploader` (اختيار، معاينة محلية، تحقق نوع وحجم قبل الرفع، progress، إلغاء)، `openProtectedDocument(url)` (fetch بـ Bearer ← Blob URL ← `window.open` على نفس النقرة ← revoke)، `openSignedUrl(fetcher)` (يطلب الرابط عند الضغط، يفتحه في تاب جديد `noopener`، ما يخزنهوش).

**أماكن الملفات:** `src/shared/ui/admin/image-uploader/*` · `src/shared/lib/open-protected-document.ts`.

**المعالجة:**

1. التاب لازم يتفتح **متزامن مع النقرة** (قبل الـ await) وبعدين نملاه، وإلا المتصفح يمنع الـ popup.
2. Blob URL بيتلغي (revoke) بعد التحميل أو دقيقة.
3. رفع الصور timeout 60s، زر معطّل أثناء الرفع، 429 ← رسالة بـ Retry-After، 400 `*_file_invalid` ← رسالة.
4. معاينة الصورة بـ `URL.createObjectURL` وتتلغي عند التفكيك.
5. الـ Signed URL ما بيتسجلش في console ولا في الأخطاء.

**الاختبارات:** وحدة لفتح المستند (mock window.open). مكون للرفع بملف كبير/نوع غلط. اختبار revoke.

**خارج المهمة:** قص الصور.

**سكرينات:** uploader بكل الحالات.

## Implemented

- `ImageUploader` بفحص نوع وحجم (`image-validation.ts`، 5MB افتراضي) وprogress وإلغاء.
- `openProtectedDocument` (تاب متزامن مع النقرة، Blob URL، revoke بعد `PROTECTED_DOCUMENT_REVOKE_MS = 60_000`) و`openSignedUrl` (`UnsafeSignedUrlError`، ما بيتخزنش).
- عرض تجريبي `/dev/admin-uploader`.

## Where

- `src/shared/ui/admin/image-uploader/` — `image-uploader.tsx` و`image-validation.ts`
- `src/shared/lib/open-protected-document.ts`
- `src/shared/ui/admin/image-uploader/image-uploader.test.tsx` · `src/shared/lib/open-protected-document.test.ts` — الاختبارات

## Acceptance

- [x] فتح المستند (mock `window.open`) واختبار revoke — evidence: `open-protected-document.test.ts`
- [x] رفع ملف كبير أو نوع غلط — evidence: `image-uploader.test.tsx`

## Notes

**النتيجة (2026-11-27):** ✅ تم (1659 unit / 471 e2e). ImageUploader بفحص نوع وحجم (5MB كحد افتراضي لأن العقد ما بيحددش للصور الإدارية) وprogress وإلغاء وtimeout 60 ثانية، و`openProtectedDocument` و`openSignedUrl` في `src/shared/lib/open-protected-document.ts`. العرض التجريبي `/dev/admin-uploader`.

## Bugs

None recorded.
