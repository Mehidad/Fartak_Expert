/*
  بخش «بازدید بعدی» — کاملاً دیتامحور.
  کارت از پرونده واقعیِ تخصیص‌یافته (myRequests) ساخته می‌شود:
  - اگر پرونده‌ای زمان بازدید ثبت‌شده داشته باشد (nextVisitAtUtc) → زمان واقعی نمایش داده می‌شود.
  - اگر هنوز زمانی ست نشده باشد → بج «زمان بازدید تعیین نشده» + دکمه اصلی «ثبت بازدید»
    (چیز ساختگی نشان داده نمی‌شود).
  - وقتی بک‌اند وضعیت تأیید کشاورز/ایجنت را بدهد (farmerApprovalStatus)،
    چیپ وضعیت «در انتظار تأیید / تأیید شد / درخواست تغییر زمان» نشان داده می‌شود.
*/
import { Clock, MapPin, Check, ClipboardList, Navigation, CalendarDays, FileText, UserCheck } from 'lucide-react'
import { Button } from '../../components/ui'
import fieldPhoto from '../../assets/field-photo.jpg'
import { faDateTime, faNum } from '../../utils/format'
import { APPROVAL_TITLES } from '../visit/constants'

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

  return (
    <section className="mt-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] text-muted">برنامه پیش رو</p>
          <h2 className="mt-0.5 text-[15px] font-black">بازدید بعدی</h2>
        </div>
        <span
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
            scheduled
              ? 'bg-gold-100 text-gold-700 ring-1 ring-gold-300/60'
              : 'bg-black/[0.05] text-muted ring-1 ring-black/[0.03]'
          }`}
        >
          <Clock className="size-3.5" />
          {scheduled ? faDateTime(visit.nextVisitAtUtc) : 'زمان بازدید تعیین نشده'}
        </span>
      </div>

      <div className="mt-3 overflow-hidden rounded-[24px] shadow-lift ring-1 ring-black/[0.05]">
        {/* عکس تیره مزرعه با اطلاعات روی آن — همه از پرونده واقعی */}
        <div className="relative">
          <img src={fieldPhoto} alt={farmName} className="h-48 w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/5" />
          <div className="absolute inset-x-0 bottom-0 p-4 text-white">
            <span className="inline-flex rounded-full bg-white/15 px-2.5 py-1 font-mono text-[10px] font-bold text-white/85 ring-1 ring-white/20 backdrop-blur-sm" dir="ltr">
              {visit.trackingCode}
            </span>
            <p className="mt-1.5 text-sm font-black">{farmName}</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-white/80">
              <MapPin className="size-3.5" />
              {visit.landAddress} • {faNum(visit.totalAreaHectares)} هکتار
            </p>
          </div>
        </div>

        {/* وضعیت تأیید زمان از سوی کشاورز/ایجنت — وقتی بک‌اند بدهد نمایش داده می‌شود */}
        {scheduled && visit.farmerApprovalStatus && (
          <div
            className={`flex flex-wrap items-center gap-2 rounded-2xl px-3.5 py-2.5 text-[11px] font-bold ${
              visit.farmerApprovalStatus === 'approved'
                ? 'bg-brand-50 text-brand-800 ring-1 ring-brand-200/60'
                : visit.farmerApprovalStatus === 'change_requested'
                  ? 'bg-gradient-to-l from-gold-100 to-gold-50 text-gold-700 ring-1 ring-gold-300/50'
                  : 'bg-surface text-muted ring-1 ring-black/[0.04]'
            }`}
          >
            <UserCheck className="size-3.5 shrink-0" />
            {APPROVAL_TITLES[visit.farmerApprovalStatus] ?? 'وضعیت تأیید نامشخص'}
            {visit.farmerApprovalStatus === 'change_requested' && visit.proposedVisitAtUtc && (
              <span className="font-normal">— پیشنهاد کشاورز: {faDateTime(visit.proposedVisitAtUtc)}</span>
            )}
          </div>
        )}

        {/* نیازهای واقعی کشاورز + دکمه‌ها */}
        <div className="bg-white p-4">
          {todos ? (
            <ul className="space-y-2.5">
              {todos.map((item) => (
                <li key={item} className="flex items-center gap-2 text-xs font-bold text-ink">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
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
          </div>
        </div>
      </div>
    </section>
  )
}
