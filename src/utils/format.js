/* ابزارهای نمایش — یک‌بار تعریف، همه‌جا استفاده */

/* عدد فارسی: fa(169) -> «۱۶۹» */
export const fa = (n) => n.toLocaleString('fa-IR')

/*
  تاریخ شمسی امروز، بدون هیچ کتابخانه‌ای!
  مرورگر خودش تقویم جلالی را می‌داند: fa-IR = فارسی، u-ca-persian = تقویم هجری شمسی
  خروجی مثل: «یکشنبه ۸ آذر ۱۴۰۵»
*/
export const faToday = () =>
  new Intl.DateTimeFormat('fa-IR-u-ca-persian', { dateStyle: 'full' }).format(new Date())
