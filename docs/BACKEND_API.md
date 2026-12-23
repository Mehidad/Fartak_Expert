# نیازمندی‌های API بک‌اند فرتاک — پنل کارشناس (فاز ثبت بازدید)

این سند، فهرست دقیق چیزی است که فرانت پنل کارشناس (React) از بک‌اند نیاز دارد.
قراردادهای عمومی:

- احراز هویت: هدر `Authorization: Bearer {accessToken}` — فقط نقش `Expert`
- شناسه‌ها: رشتهٔ اسنوفلیک ۶۴بیتی
- پاسخ‌ها: camelCase؛ تاریخ‌ها UTC ISO 8601
- خطاها: کد وضعیت + بدنهٔ `{ code, message, details }`

---

## ۱) GET `/api/experts/me/requests/{id}` — جزئیات کامل پرونده (ضروری)

همهٔ فیلدهای آیتم لیست فعلی + فیلدهای تازه:

| فیلد | نوع | توضیح |
|---|---|---|
| `farmerNationalId` | `string\|null` | کد ملی کشاورز |
| `farmTitle` | `string\|null` | نام/مستعار مزرعه اگر ثبت شده |
| `cropTitle` | `string\|null` | نوع محصول (مثل «گندم آبی») |
| `plantedAtUtc` | `ISO datetime\|null` | تاریخ کاشت |
| `latitude` / `longitude` | `number\|null` | مختصات مزرعه برای مسیریابی |
| `nextVisitAtUtc` | `ISO datetime\|null` | زمان بازدید برنامه‌ریزی‌شده فعلی |
| `photoUrls` | `string[]` | عکس‌های پرونده |

- اگر پرونده متعلق به کارشناس جاری نباشد → `404`
- تا آماده شدن این endpoint، فرانت از روی آیتم لیست جزئیات را می‌سازد (fallback در `provider.js`).

## ۲) POST `/api/experts/me/requests/{id}/visits` — ثبت گزارش بازدید (ضروری — هستهٔ جریان)

بدنهٔ درخواست:

```json
{
  "growthStageCode": "germination | tillering | stem_elongation | booting | heading | ripening",
  "growthStageTitle": "متن فارسی همان لحظه",
  "statusNotes": "string | null",
  "scheduledAtUtc": "ISO datetime (UTC) — زمان بازدید انتخابی",
  "visitKind": "in_person | phone",
  "visitNeedKeys": ["germination_check", "photos", "pest_status", "irrigation_status", "other"],
  "reviewNotes": "string | null",
  "checklistItems": [
    { "key": "seed_condition | pests | uniformity | weeds | equipment",
      "checked": true,
      "condition": "good | medium | bad | null" }
  ],
  "checklistNotes": "string | null",
  "photos": [
    { "fileName": "field-1.jpg", "contentType": "image/jpeg", "dataBase64": "..." }
  ]
}
```

رفتار مورد انتظار سمت بک‌اند:
- رکورد Visit با همهٔ فیلدها ذخیره شود؛ عکس‌ها در استوریج ذخیره و آدرس‌شان به رکورد وصل شود.
- `statusCode` پرونده به `reporting` (تکمیل گزارش) تغییر کند.
- `nextVisitAtUtc` پرونده = `scheduledAtUtc` ست شود.
- اعلان «زمان بازدید ثبت شد» به کشاورز ارسال شود.
- اعتبارسنجی: `scheduledAtUtc` نباید در گذشته باشد؛ `checklistItems` برای هر key یک آیتم.

پاسخ موفق:

```json
{
  "id": "...",
  "requestId": "...",
  "statusCode": "reporting",
  "statusTitle": "تکمیل گزارش",
  "nextVisitAtUtc": "...",
  "submittedAtUtc": "..."
}
```

## ۳) POST `/api/uploads/photos` — آپلود عکس (پیشنهادی، ترجیحی)

`multipart/form-data` با فیلد `file`؛ خروجی `{ id, url }`.
تا آماده شدن، فرانت عکس‌ها را base64 داخل بدنهٔ ثبت بازدید می‌فرستد؛ اگر این endpoint آماده شد،
فرانت سوییچ می‌کند و فیلد `photos` در ثبت بازدید به لیست آدرس تبدیل می‌شود.

## ۴) PATCH `/api/experts/me/requests/{id}/visit-schedule` — تغییر زمان بازدید (پیشنهادی)

Body: `{ "scheduledAtUtc": "ISO datetime" }` — فقط زمان رکورد بازدید فعال را جابجا می‌کند
+ اعلان «تغییر زمان بازدید» به کشاورز.

## ۵) فیلد `nextVisitAtUtc` در آیتم لیست `GET /api/experts/me/requests` (پیشنهادی)

برای نمایش کارت «بازدید بعدی» داشبورد بدون یک درخواست اضافه.

## وضعیت‌های پرونده (statusCode)

`assigned` (نیازمند بررسی) → `visit_scheduled` (بازدید پیش رو) → `in_visit` (در حال بازدید) → `reporting` (تکمیل گزارش)

فرانت روی همین کدها نگاشت مرحلهٔ Stepper جزئیات پرونده را ساخته است؛ اگر نام‌گذاری متفاوت است،
لطفاً همین نام‌ها یا جدول معادل اعلام شود.

---

**اولویت پیشنهادی پیاده‌سازی:** (۱) سپس (۲) — با این دو، جریان کامل ثبت بازدید روی بک‌اند واقعی کار می‌کند.
(۳) و (۴) و (۵) بهبودهای بعدی هستند و فرانت تا آن موقع fallback دارد.
