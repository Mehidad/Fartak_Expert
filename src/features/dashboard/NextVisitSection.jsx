/*
<<<<<<< HEAD
  بخش «بازدید بعدی» — فعلاً با دیتای demo (زمان‌بندی بازدید فاز بعدی بک‌اند است).
  کارت عکس تیره + چک‌لیست + سه دکمه، دقیقاً مطابق طرح.
*/
import { Clock, MapPin, Check, ClipboardList, Navigation, CalendarDays } from 'lucide-react'
import { Button } from '../../components/ui'
import fieldPhoto from '../../assets/field-photo.jpg'

const NEXT_VISIT = {
  when: 'پنجشنبه، ۲۶ آذر • ۱۰:۳۰',
  trackingCode: 'FT-1403-0291',
  farmName: 'مزرعه علی اکبری',
  location: 'آقدره، روستای درگز',
  checklist: ['بررسی جوانه‌زنی', 'سنجش (رطوبت) خاک', 'کنترل علف‌های هرز'],
}

export default function NextVisitSection() {
  const visit = NEXT_VISIT
=======
  بخش «بازدید بعدی» — کاملاً دیتامحور؛ هاردکد «مزرعه علی اکبری» حذف شد.
  کارت از پرونده واقعیِ تخصیص‌یافته (myRequests) ساخته می‌شود:
  - اگر پرونده‌ای زمان بازدید ثبت‌شده داشته باشد (nextVisitAtUtc) → زمان واقعی نمایش داده می‌شود.
  - اگر هنوز زمانی ست نشده باشد → بج «زمان بازدید تعیین نشده» + دکمه اصلی «ثبت بازدید»
    (همان کاری که کاربر خواست: چیزی ساختگی نشان داده نشود).
*/
import { Clock, MapPin, Check, ClipboardList, Navigation, CalendarDays, FileText } from 'lucide-react'
import { Button } from '../../components/ui'
import fieldPhoto from '../../assets/field-photo.jpg'
import { faDateTime, faNum } from '../../utils/format'

/* انتخاب پرونده شاخص: اول پرونده‌ای که بازدیدش زمان‌بندی شده، بعد پرونده نیازمند بررسی، بعد اولین پرونده */
function pickFeatured(requests = []) {
  return (
    requests.find((r) => r.statusCode === 'visit_scheduled' && r.nextVisitAtUtc) ??
    requests.find((r) => r.statusCode === 'visit_scheduled') ??
    requests.find((r) => r.statusCode === 'assigned') ??
    requests[0] ??
    null
  )
}

const mapsUrl = (r) =>
  r.latitude != null && r.longitude != null
    ? `https://www.google.com/maps/search/?api=1&query=${r.latitude},${r.longitude}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.landAddress ?? '')}`

export default function NextVisitSection({ requests = [] }) {
  const visit = pickFeatured(requests)
  if (!visit) return null

  const scheduled = Boolean(visit.nextVisitAtUtc)
  const farmName = visit.farmTitle ?? `مزرعه ${visit.farmerFullName}`
  const todos = visit.needTitles?.length > 0 ? visit.needTitles : null

>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
  return (
    <section className="mt-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] text-muted">برنامه پیش رو</p>
          <h2 className="mt-0.5 text-base font-black">بازدید بعدی</h2>
        </div>
<<<<<<< HEAD
        <span className="flex items-center gap-1.5 rounded-full bg-gold-100 px-3 py-1.5 text-xs font-bold text-gold-700">
          <Clock className="size-3.5" />
          {visit.when}
=======
        <span
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
            scheduled ? 'bg-gold-100 text-gold-700' : 'bg-black/5 text-muted'
          }`}
        >
          <Clock className="size-3.5" />
          {scheduled ? faDateTime(visit.nextVisitAtUtc) : 'زمان بازدید تعیین نشده'}
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
        </span>
      </div>

      <div className="mt-3 overflow-hidden rounded-3xl shadow-sm">
<<<<<<< HEAD
        {/* عکس تیره مزرعه با اطلاعات روی آن */}
        <div className="relative">
          <img src={fieldPhoto} alt={visit.farmName} className="h-44 w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />
          <div className="absolute inset-x-0 bottom-0 p-4 text-white">
            <p className="text-right font-mono text-[11px] text-white/70" dir="ltr">{visit.trackingCode}</p>
            <p className="mt-0.5 text-sm font-black">{visit.farmName}</p>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-white/80">
              <MapPin className="size-3.5" />
              {visit.location}
=======
        {/* عکس تیره مزرعه با اطلاعات روی آن — همه از پرونده واقعی */}
        <div className="relative">
          <img src={fieldPhoto} alt={farmName} className="h-44 w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />
          <div className="absolute inset-x-0 bottom-0 p-4 text-white">
            <p className="text-right font-mono text-[11px] text-white/70" dir="ltr">{visit.trackingCode}</p>
            <p className="mt-0.5 text-sm font-black">{farmName}</p>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-white/80">
              <MapPin className="size-3.5" />
              {visit.landAddress} • {faNum(visit.totalAreaHectares)} هکتار
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
            </p>
          </div>
        </div>

<<<<<<< HEAD
        {/* چک‌لیست + دکمه‌ها */}
        <div className="bg-white p-4">
          <ul className="space-y-2.5">
            {visit.checklist.map((item) => (
              <li key={item} className="flex items-center gap-2 text-xs font-bold text-ink">
                <Check className="size-4 text-brand-600" strokeWidth={3} />
                {item}
              </li>
            ))}
          </ul>

          <Button variant="primary" full icon={ClipboardList} className="mt-4">
            چک‌لیست بازدید
          </Button>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button variant="secondary" icon={Navigation}>مسیریابی</Button>
            <Button variant="secondary" icon={CalendarDays}>تغییر زمان</Button>
=======
        {/* نیازهای واقعی کشاورز + دکمه‌ها */}
        <div className="bg-white p-4">
          {todos ? (
            <ul className="space-y-2.5">
              {todos.map((item) => (
                <li key={item} className="flex items-center gap-2 text-xs font-bold text-ink">
                  <Check className="size-4 text-brand-600" strokeWidth={3} />
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted">این کشاورز نیاز مشخصی ثبت نکرده است؛ در بازدید مشخص می‌شود.</p>
          )}

          {/* دکمه اصلی: تا وقتی زمانی ست نشده «ثبت بازدید»؛ بعد از ست شدن «چک‌لیست بازدید» */}
          <Button
            variant="primary"
            full
            size="lg"
            icon={scheduled ? ClipboardList : CalendarDays}
            className="mt-4"
            onClick={() => (window.location.hash = `#/visit/${visit.id}${scheduled ? '?step=4' : ''}`)}
          >
            {scheduled ? 'چک‌لیست بازدید' : 'ثبت بازدید'}
          </Button>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button variant="secondary" icon={Navigation} onClick={() => window.open(mapsUrl(visit), '_blank')}>
              مسیریابی
            </Button>
            {scheduled ? (
              <Button variant="secondary" icon={CalendarDays} onClick={() => (window.location.hash = `#/visit/${visit.id}?step=2`)}>
                تغییر زمان
              </Button>
            ) : (
              <Button variant="secondary" icon={FileText} onClick={() => (window.location.hash = `#/file/${visit.id}`)}>
                جزئیات پرونده
              </Button>
            )}
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
          </div>
        </div>
      </div>
    </section>
  )
}
