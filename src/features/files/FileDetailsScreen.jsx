/*
  FileDetailsScreen — صفحه جزئیات پرونده (مسیر: #/file/{id})
  قانون بدون تناقض: این صفحه فقط و فقط «همان آیتم‌هایی که کشاورز در فرم درخواست
  پر کرده» را نشان می‌دهد — با همان عنوان‌ها — هیچ آیتم اضافه‌ای (مثل شوری خاک،
  نوع محصول یا تاریخ کاشتِ خارج از فرم) وجود ندارد. هر فیلدی که کشاورز پر نکرده
  یا هنوز از بک‌اند نرسیده، ردیفش مخفی می‌شود (null-safe).

  داده از GET /api/experts/me/requests/{id} (SupplyRequestDetailDto)؛ تا آماده‌شدن این
  endpoint، provider همان فیلدهای واقعی آیتم لیست را می‌دهد و با detailComplete:false
  یک نوار شفاف بالای صفحه اعلام می‌کند که فیلدهای تکمیلی فرم هنوز در دسترس نیست.
*/
import { useEffect, useState } from 'react'
import { ArrowLeft, User, Phone, MapPin, Wheat, Layers, Droplets, Navigation, CalendarPlus, Info } from 'lucide-react'
import Stepper from '../../components/ui/Stepper.jsx'
import { Badge, Button } from '../../components/ui'
import { data } from '../../lib/provider'
import { faNum, faMobile, faDigits, faDate } from '../../utils/format'

/*
  مراحل بررسی پرونده توسط کارشناس:
  بررسی درخواست ← اطلاعات کشاورز ← بازدید مزرعه ← ثبت وضعیت.
  نگاشت statusCode → مرحله: پروندهٔ تازه‌تخصیص در «بررسی درخواست» است؛
  با ست‌شدن زمان در «بازدید مزرعه» و پس از ثبت گزارش در «ثبت وضعیت».
*/
const FLOW_STEPS = ['بررسی درخواست', 'اطلاعات کشاورز', 'بازدید مزرعه', 'ثبت وضعیت']
function stageOf(r) {
  switch (r.statusCode) {
    case 'visit_scheduled':
      return r.nextVisitAtUtc ? 2 : 1
    case 'in_visit':
      return 2
    case 'reporting':
      return 3
    default:
      return 0
  }
}

export default function FileDetailsScreen({ id }) {
  const [state, setState] = useState({ loading: true, request: null, error: null })

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const request = await data.fileDetail(id)
        if (alive) setState({ loading: false, request, error: null })
      } catch (error) {
        if (alive) setState({ loading: false, request: null, error })
      }
    })()
    return () => {
      alive = false
    }
  }, [id])

  if (state.loading) return <div className="h-64 animate-pulse rounded-[22px] bg-gradient-to-l from-white to-white/40" />

  if (state.error || !state.request) {
    return (
      <div className="mt-16 rounded-[22px] bg-white p-6 text-center shadow-soft ring-1 ring-black/[0.04]">
        <h2 className="text-sm font-black">این پرونده در دسترس نیست</h2>
        <p className="mt-2 text-xs text-muted">{state.error?.message}</p>
        <a href="#/files" className="mt-4 inline-block rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white shadow-[0_8px_20px_-10px_rgba(25,98,63,0.55)]">
          بازگشت به پرونده‌ها
        </a>
      </div>
    )
  }

  const r = state.request
  const stage = stageOf(r)
  const hasCoords = r.latitude != null && r.longitude != null
  const mapsUrl = hasCoords
    ? `https://www.google.com/maps/search/?api=1&query=${r.latitude},${r.longitude}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.landAddress ?? '')}`

  return (
    <>
      {/* سربرگ: دکمه بک راست + عنوان وسط + بج کد رهگیری چپ */}
      <div className="flex items-center justify-between gap-3">
        <a
          href="#/files"
          aria-label="بازگشت"
          className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-white text-ink ring-1 ring-black/[0.06] shadow-soft transition active:scale-95"
        >
          <ArrowLeft className="size-5" />
        </a>
        <h1 className="text-lg font-black">جزئیات پرونده</h1>
        <Badge tone="green" className="max-w-40 truncate font-mono" dir="ltr">{r.trackingCode}</Badge>
      </div>
      <p className="mt-1.5 text-right text-xs leading-relaxed text-muted">اطلاعات کشاورز، زمین و درخواست حمایت را بررسی کنید.</p>

      {/* نوار مراحل — وضعیت فعلی پرونده در جریان بررسی کارشناس */}
      <Stepper
        title={`مرحله ${FLOW_STEPS[stage]}`}
        steps={FLOW_STEPS}
        activeIndex={stage}
        className="mt-4"
        trailing={{ label: 'ثبت بازدید', href: `#/visit/${r.id}` }}
      />

      {/* نوار شفاف وقتی endpoint جزئیات هنوز آماده نیست — فیلدهای تکمیلی فرم کشاورز در دسترس نیست */}
      {r.detailComplete === false && (
        <div className="mt-3 flex items-start gap-2.5 rounded-[18px] bg-gradient-to-l from-gold-100 to-gold-50 p-3.5 text-gold-700 ring-1 ring-gold-300/50">
          <Info className="mt-0.5 size-4 shrink-0" />
          <p className="text-[11px] font-bold leading-relaxed">
            endpoint جزئیات پرونده (GET /api/experts/me/requests/{'{id}'}) هنوز روی بک‌اند آماده نیست؛ فعلاً فقط فیلدهای موجودِ
            آیتم لیست نمایش داده می‌شود و باقی فیلدهای فرم کشاورز پس از آماده‌شدن endpoint به‌صورت خودکار ظاهر می‌شوند.
          </p>
        </div>
      )}

      {/* بخش ۱ فرم کشاورز — اطلاعات کشاورزی (از پروفایل کشاورز) */}
      <section className="mt-4 rounded-[22px] bg-white p-4 shadow-soft ring-1 ring-black/[0.04]">
        <div className="flex items-center justify-start gap-2.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-brand-100 text-brand-700 ring-1 ring-brand-200/60">
            <User className="size-5" />
          </span>
          <div className="text-right">
            <h2 className="text-sm font-black">اطلاعات کشاورز</h2>
            <p className="mt-0.5 text-[11px] text-muted">بخش ۱ فرم درخواست — از پروفایل کشاورز</p>
          </div>
        </div>
        <div className="mt-2">
          <Row label="نام و نام خانوادگی">{r.farmerFullName}</Row>
          {r.farmerNationalId && <Row label="کد ملی">{faDigits(r.farmerNationalId)}</Row>}
          {r.farmerMobile && (
            <Row label="تلفن همراه" last>
              <a href={`tel:${r.farmerMobile}`} className="inline-flex items-center gap-1.5 font-mono text-brand-700" dir="ltr">
                <Phone className="size-3.5" />
                {faMobile(r.farmerMobile)}
              </a>
            </Row>
          )}
          {!r.farmerMobile && <Row label="تاریخ ثبت درخواست" last>{faDate(r.createdAtUtc)}</Row>}
        </div>
      </section>

      {/* بخش ۲ فرم کشاورز — مشخصات زمین و کشت */}
      <section className="mt-3 rounded-[22px] bg-white p-4 shadow-soft ring-1 ring-black/[0.04]">
        <div className="flex items-center justify-start gap-2.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-gold-100 text-gold-600 ring-1 ring-gold-300/50">
            <Wheat className="size-5" />
          </span>
          <div className="text-right">
            <h2 className="text-sm font-black">مشخصات زمین و کشت</h2>
            <p className="mt-0.5 text-[11px] text-muted">بخش ۲ فرم درخواست — همان فیلدهایی که کشاورز پر کرده</p>
          </div>
        </div>
        <div className="mt-2">
          {r.totalAreaHectares != null && (
            <Row label="مساحت کل زمین">
              <span className="inline-flex items-center gap-1.5">
                <Layers className="size-3.5 text-muted" />
                {faNum(r.totalAreaHectares)} هکتار
              </span>
            </Row>
          )}
          {r.wheatAreaHectares != null && (
            <Row label="سطح زیر کشت گندم">{faNum(r.wheatAreaHectares)} هکتار</Row>
          )}
          {r.landOwnershipTitle && <Row label="مالکیت زمین">{r.landOwnershipTitle}</Row>}
          {r.varietyTitle && <Row label="رقم گندم">{r.varietyTitle}</Row>}
          {r.landAddress && (
            <Row label="نشانی دقیق زمین">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 text-muted" />
                {r.landAddress}
              </span>
            </Row>
          )}
          {hasCoords && (
            <Row label="مختصات مزرعه (اختیاری)" last>
              <span className="font-mono text-xs" dir="ltr">{r.latitude}, {r.longitude}</span>
            </Row>
          )}
        </div>
      </section>

      {/* بخش ۳ فرم کشاورز — وضعیت منابع زمین */}
      {(r.soilTestStatusTitle || r.waterSourceTitle || r.waterAccessTitle || r.irrigationTypeTitle) && (
        <section className="mt-3 rounded-[22px] bg-white p-4 shadow-soft ring-1 ring-black/[0.04]">
          <div className="flex items-center justify-start gap-2.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-sky-100 text-sky-700 ring-1 ring-sky-200/60">
              <Droplets className="size-5" />
            </span>
            <div className="text-right">
              <h2 className="text-sm font-black">وضعیت منابع زمین</h2>
              <p className="mt-0.5 text-[11px] text-muted">بخش ۳ فرم درخواست — همان گزینه‌های فرم کشاورز</p>
            </div>
          </div>
          <div className="mt-2">
            {r.soilTestStatusTitle && <Row label="وضعیت آزمون خاک">{r.soilTestStatusTitle}</Row>}
            {r.waterSourceTitle && <Row label="منبع آب">{r.waterSourceTitle}</Row>}
            {r.waterAccessTitle && <Row label="کیفیت دسترسی به آب">{r.waterAccessTitle}</Row>}
            {r.irrigationTypeTitle && <Row label="روش آبیاری" last>{r.irrigationTypeTitle}</Row>}
          </div>
        </section>
      )}

      {/* بخش ۴ فرم کشاورز — نیازها و توضیحات تکمیلی */}
      <section className="mt-3 rounded-[22px] bg-white p-4 shadow-soft ring-1 ring-black/[0.04]">
        <div className="flex items-center justify-start gap-2.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-brand-100 text-brand-700 ring-1 ring-brand-200/60">
            <Info className="size-5" />
          </span>
          <div className="text-right">
            <h2 className="text-sm font-black">نیازها و توضیحات تکمیلی</h2>
            <p className="mt-0.5 text-[11px] text-muted">بخش ۴ فرم درخواست — نیازهای انتخابی کشاورز</p>
          </div>
        </div>
        <div className="mt-2">
          <Row label="نیازهای اعلام‌شده">
            {r.needTitles?.length > 0 ? r.needTitles.join('، ') : '—'}
          </Row>
          {r.extraNote && <Row label="توضیحات تکمیلی" last>{r.extraNote}</Row>}
          {!r.extraNote && r.statusTitle && <Row label="وضعیت فعلی پرونده" last>{r.statusTitle}</Row>}
        </div>
      </section>

      {/* نوار اکشن — ورود به جریان ثبت وضعیت و زمان‌بندی بازدید + مسیریابی */}
      <div className="mt-4 grid gap-2">
        <Button variant="primary" full size="lg" icon={CalendarPlus} onClick={() => (window.location.hash = `#/visit/${r.id}`)}>
          ثبت وضعیت و زمان‌بندی بازدید
        </Button>
        <Button variant="secondary" full icon={Navigation} onClick={() => window.open(mapsUrl, '_blank')}>
          مسیریابی مزرعه
        </Button>
      </div>
    </>
  )
}

/* ردیف اطلاعات: برچسب خاکستری بالا، مقدار بولد پایین — مثل کارت فیگما */
function Row({ label, children }) {
  return (
    <div className="border-t border-line/80 py-3 text-right first:border-t-0">
      <p className="text-[11px] text-muted">{label}</p>
      <div className="mt-1 text-sm font-bold">{children}</div>
    </div>
  )
}
