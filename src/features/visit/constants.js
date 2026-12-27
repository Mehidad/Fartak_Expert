/*
  ثابت‌های جریان «ثبت وضعیت و زمان‌بندی بازدید».

  قاعدهٔ طلایی (بدون تناقض): آیتم‌هایی که کارشناس می‌بیند و پر می‌کند فقط از دو منبع می‌آیند:
  ۱) دیتای واقعی پرونده = همان فیلدهایی که کشاورز در فرم درخواست پر کرده
     (بخش‌های ۲/۳/۴ فرم: مساحت کل زمین، سطح زیر کشت گندم، مالکیت زمین، رقم گندم،
      نشانی زمین، وضعیت آزمون خاک، منبع آب، کیفیت دسترسی به آب، روش آبیاری،
      نیازها و توضیحات تکمیلی) — هیچ آیتم اضافه‌ای مثل «شوری خاک» وجود ندارد.
  ۲) جدول lookup مشترک بک‌اند (GET /api/lookups/groups/{group}) — یعنی گزینه‌های
     فرم کارشناس از همان جدولی می‌آید که فرم کشاورز استفاده می‌کند.

  فهرست‌های پایین فقط «پیش‌فرضِ موقت»اند تا بک‌اند lookup را نداده؛ به محض آماده‌شدن
  lookup، متن واقعی جدول نمایش داده می‌شود (بدون تغییر فرانت).
*/

/*
  فرم ۱ — گزینه‌های «وضعیت جدید پرونده» (رادیو ثبت وضعیت؛ مطابق فیگما Sabt Vaziat).
  پیش‌فرض موقت → lookup group: request-status-options
*/
export const REQUEST_STATUS_OPTIONS = [
  { code: 'needs_more_info', title: 'نیاز به تکمیل اطلاعات' },
  { code: 'info_complete', title: 'اطلاعات تکمیل شد' },
  { code: 'needs_decision', title: 'نیاز به تصمیم‌گیری' },
  { code: 'needs_visit', title: 'نیاز به بازدید برای مشاهده کامل' },
  { code: 'needs_initial_inspection', title: 'نیاز به معاینه اولیه' },
]

/* فرم ۱ — ضمیمه‌های پیشنهادی کارشناس برای پرونده/بازدید (چک‌باکس فیگما) */
export const RECOMMENDED_ATTACHMENTS = [
  { key: 'farm_photos', title: 'تصویر محیط مزرعه' },
  { key: 'soil_sampling', title: 'نمونه‌برداری خاک' },
]

/*
  فرم ۲ — «موارد بررسی در بازدید» (چک‌باکس فیگما Zaman Bazdid).
  پیش‌فرض موقت → lookup group: visit-review-items
*/
export const REVIEW_ITEMS = [
  { key: 'growth_status', title: 'وضعیت رشد، رطوبت و یکنواختی گیاه' },
  { key: 'pests_weeds', title: 'آفات، بیماری‌ها و علف‌های هرز' },
  { key: 'soil_condition', title: 'وضعیت خاک و رطوبت زمین' },
  { key: 'irrigation_check', title: 'وضعیت آبیاری و منابع آب' },
  { key: 'area_check', title: 'مساحت و مرزهای مزرعه' },
]

/* فرم ۴ (فاز گزارش میدانی) — چک‌لیست بازدید حضوری؛ کلیدها ثابت می‌مانند تا قرارداد بک‌اند نشکند */
export const CHECKLIST_ITEMS = [
  { key: 'seed_condition', title: 'وضعیت بذر و جوانه‌زنی' },
  { key: 'pests', title: 'آفات و بیماری‌ها' },
  { key: 'uniformity', title: 'یکنواختی کشت و رشد بوته' },
  { key: 'weeds', title: 'کنترل علف‌های هرز' },
  { key: 'equipment', title: 'تجهیزات آبیاری و تسهیلات مزرعه' },
]

/* فرم ۴ — وضعیت هر آیتم چک‌لیست (سلکت «مناسب/متوسط/نامناسب» فیگما) */
export const CHECKLIST_CONDITIONS = [
  { code: 'good', title: 'مناسب' },
  { code: 'medium', title: 'متوسط' },
  { code: 'bad', title: 'نامناسب' },
]

/* فرم ۲ — نوع بازدید */
export const VISIT_KINDS = [
  { code: 'in_person', title: 'بازدید حضوری' },
  { code: 'phone', title: 'بازدید تلفنی' },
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
