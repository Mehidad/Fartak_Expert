/* ابزارهای نمایش — یک‌بار تعریف، همه‌جا استفاده */

/* عدد فارسی: fa(169) -> «۱۶۹» */
export const fa = (n) => (n ?? 0).toLocaleString('fa-IR')

/* عدد فارسی با حفظ اعشار: faNum(15.5) -> «۱۵٫۵» */
export const faNum = (n) => (n ?? 0).toLocaleString('fa-IR', { maximumFractionDigits: 1 })

<<<<<<< HEAD
/* موبایل: 09151234567 -> ۰۹۱۵۱۲۳۴۵۶۷ (ارقام فارسی، جهت ltr برای tel:) */
export const faMobile = (m) =>
  (m ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
=======
/* موبایل: 09151234567 -> ۰۹۱۵-۱۲۳-۴۵۶۷ (ارقام فارسی، جهت ltr برای tel:) */
export const faMobile = (m) =>
  (m ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])

/* ارقام فارسی برای رشته‌های عددی مثل کد ملی */
export const faDigits = (s) =>
  (s ?? '').toString().replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9

/*
  تاریخ شمسی از رشتهٔ UTC — مرورگر خودش تقویم جلالی را می‌داند.
  زمان‌ها UTC هستند و با منطقهٔ زمانی تهران نمایش داده می‌شوند.
*/
const tehran = { timeZone: 'Asia/Tehran' }

export const faDate = (iso) =>
  iso
    ? new Intl.DateTimeFormat('fa-IR-u-ca-persian', { ...tehran, dateStyle: 'medium' }).format(new Date(iso))
    : '—'

export const faDateTime = (iso) =>
  iso
    ? new Intl.DateTimeFormat('fa-IR-u-ca-persian', { ...tehran, dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso))
    : '—'

/* تاریخ شمسی امروز، مثل: «یکشنبه ۸ آذر ۱۴۰۳» */
export const faToday = () =>
  new Intl.DateTimeFormat('fa-IR-u-ca-persian', { ...tehran, dateStyle: 'full' }).format(new Date())

/* زمان نسبی: «۳۵ دقیقه پیش»، «۲ ساعت پیش»، «۳ روز پیش» و در غیر این صورت تاریخ */
export function relativeTime(iso) {
  if (!iso) return '—'
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diffMs / 60_000)
  if (mins < 1) return 'همین حالا'
  if (mins < 60) return `${fa(mins)} دقیقه پیش`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${fa(hours)} ساعت پیش`
  const dayCount = Math.floor(hours / 24)
  if (dayCount < 7) return `${fa(dayCount)} روز پیش`
  return faDate(iso)
}
