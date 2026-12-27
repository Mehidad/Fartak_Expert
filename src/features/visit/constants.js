/*
  ثابت‌های جریان «ثبت بازدید» — متن‌ها و کدها یک‌جا، تا بعداً وقتی بک‌اند
  جدول lookup مراحل رشد را داد، فقط همین فایل عوض شود.

  نگاشت کد → متن دقیقاً در payload ارسالی به بک‌اند هم می‌آید
  (هم code و هم title)، تا بک‌اند به lookup سمت خودش وصل کند.
*/

/* فرم ۱ — مراحل رشد گندم (مطابق مراحل استاندارد زراعی) */
export const GROWTH_STAGES = [
  { code: 'germination', title: 'جوانه‌زنی (خروج بذر از خاک)' },
  { code: 'tillering', title: 'پنجه‌زنی' },
  { code: 'stem_elongation', title: 'ساقه‌روی' },
  { code: 'booting', title: 'تشکیل غلاف خوشه (بوتینگ)' },
  { code: 'heading', title: 'خوشه‌دهی و گلدهی' },
  { code: 'ripening', title: 'رسیدگی و پر شدن دانه' },
]

/* فرم ۲ — نوع بازدید */
export const VISIT_KINDS = [
  { code: 'in_person', title: 'بازدید حضوری' },
  { code: 'phone', title: 'بازدید تلفنی' },
]

/* فرم ۲ — موارد مورد نیاز در بازدید */
export const VISIT_NEEDS = [
  { key: 'germination_check', title: 'بررسی جوانه‌زنی و یکنواختی کشت' },
  { key: 'photos', title: 'اخذ عکس از مزرعه و مستندسازی' },
  { key: 'pest_status', title: 'تعیین وضعیت آفات و بیماری‌ها' },
  { key: 'irrigation_status', title: 'تعیین وضعیت آبیاری و رطوبت خاک' },
  { key: 'other', title: 'سایر موارد' },
]

/* فرم ۴ — چک‌لیست بازدید میدانی */
export const CHECKLIST_ITEMS = [
  { key: 'seed_condition', title: 'وضعیت بذر و جوانه‌زنی' },
  { key: 'pests', title: 'آفات و بیماری‌ها' },
  { key: 'uniformity', title: 'یکنواختی کشت و رشد بوته' },
  { key: 'weeds', title: 'کنترل علف‌های هرز' },
  { key: 'equipment', title: 'تجهیزات آبیاری و خدمات سال' },
]

/* فرم ۴ — وضعیت هر آیتم چک‌لیست (سلکت «مناسب/متوسط/نامناسب» فیگما) */
export const CHECKLIST_CONDITIONS = [
  { code: 'good', title: 'مناسب' },
  { code: 'medium', title: 'متوسط' },
  { code: 'bad', title: 'نامناسب' },
]

/* فرم ۲ — ساعت‌های پیشنهادی بازدید (به وقت تهران) */
export const VISIT_HOURS = [
  { h: 8, label: '۰۸:۰۰' },
  { h: 10, label: '۱۰:۰۰' },
  { h: 12, label: '۱۲:۰۰' },
  { h: 15, label: '۱۵:۰۰' },
  { h: 17, label: '۱۷:۰۰' },
]

/*
  تبدیل «روز انتخابی + ساعت تهران» به ISO UTC.
  ایران از ۱۴۰۱ تابستان‌سنجی را حذف کرده؛ جبران ثابت +03:30 درست است.
*/
export function tehranDay(dayIndex) {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tehran',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  const [y, m, d] = fmt.format(new Date(Date.now() + dayIndex * 86_400_000)).split('-').map(Number)
  /* ظهرِ آن روز به وقت UTC — فقط برای فرمت درست برچسب تاریخ */
  const label = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    timeZone: 'Asia/Tehran',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(Date.UTC(y, m - 1, d, 12)))
  return { y, m, d, label }
}

export function tehranSlotToUtcIso(day, hour) {
  /* ساعت انتخابی به وقت تهران (UTC+3:30) → UTC */
  return new Date(Date.UTC(day.y, day.m - 1, day.d, hour) - 210 * 60_000).toISOString()
}

/* برچسب فارسی زمان بازدید ثبت‌شده از ISO */
export const faVisitSlot = (iso) =>
  iso
    ? new Intl.DateTimeFormat('fa-IR-u-ca-persian', { timeZone: 'Asia/Tehran', dateStyle: 'full', timeStyle: 'short' }).format(new Date(iso))
    : '—'

/*
  پیام «توضیح مختصر» برای کشاورز و ایجنت کشاورز — بعد از ثبت زمان بازدید،
  این متن با اعلان (و پیامک) برای هر دو ارسال می‌شود؛ آن‌ها می‌توانند زمان را
  تأیید کنند یا درخواست تغییر زمان بدهند (مطابق جریان فیگما).
*/
export const farmerNoticeText = (request, iso) => {
  const farmer = request?.farmerFullName ? `${request.farmerFullName} عزیز` : 'کشاورز عزیز'
  const code = request?.trackingCode ? ` (پروندهٔ ${request.trackingCode})` : ''
  const slot = iso ? faVisitSlot(iso) : 'زمانی که کارشناس ثبت می‌کند'
  return (
    `${farmer}؛ کارشناس فرتاک برای بازدید مزرعهٔ شما${code} زمان «${slot}» را ثبت کرد. ` +
    'لطفاً این زمان را بررسی کنید: اگر مناسب است آن را تأیید بفرمایید؛ در غیر این صورت درخواست تغییر زمان بدهید تا زمان جدیدی هماهنگ شود.'
  )
}

/*
  متن نهایی پیام: اگر کارشناس متن را ویرایش کرده باشد همان استفاده می‌شود؛
  در غیر این صورت قالب خودکار با زمان انتخابیِ فعلی ساخته می‌شود
  (به همین دلیل پیام همیشه با زمان واقعی ثبت‌شده هم‌خوان است).
*/
export const effectiveFarmerNotice = (form = {}, request = null) =>
  form.farmerNoticeEdited && form.farmerNotice?.trim()
    ? form.farmerNotice
    : farmerNoticeText(request, form.scheduledAtUtc ?? request?.nextVisitAtUtc ?? null)

/* برچسب وضعیت تأیید زمان از سوی کشاورز/ایجنت — وقتی بک‌اند بدهد نمایش داده می‌شود */
export const APPROVAL_TITLES = {
  pending: 'در انتظار تأیید کشاورز',
  approved: 'زمان از سوی کشاورز تأیید شد',
  change_requested: 'کشاورز درخواست تغییر زمان داده است',
}
