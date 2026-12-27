/*
  FileDetailsScreen — صفحه جزئیات پرونده (مسیر: #/file/{id})
  مطابق فریم «جزئیات پرونده» فیگما:
  - داده از GET /api/experts/me/requests/{id} (endpoint جزئیات؛ تا آماده شدن، provider از لیست می‌سازد)
  - سربرگ: دکمه بک راست + عنوان وسط + بج کد رهگیری چپ (مثل فیگما)
  - Stepper مراحل پرونده: بررسی درخواست ← اطلاعات کشاورز ← بازدید مزرعه ← ثبت وضعیت
  - ردیف‌های نوع محصول / تاریخ کاشت / مختصات وقتی بک‌اند بدهد خودکار ظاهر می‌شوند
  - نوار اکشن پایین: «ثبت بازدید» (ورود به ویزارد ۴ فرمی) + «مسیریابی»
*/
import { useEffect, useState } from 'react'
import { ArrowLeft, User, Phone, MapPin, Wheat, Layers, FileText, Navigation, CalendarPlus } from 'lucide-react'
import Stepper from '../../components/ui/Stepper.jsx'
import { Badge, Button } from '../../components/ui'
import { data } from '../../lib/provider'
import { fa, faNum, faMobile, faDigits, faDate, faDateTime } from '../../utils/format'

/*
  مراحل بررسی پرونده توسط کارشناس — چیدمان فیگما «جزئیات پرونده»:
  بررسی درخواست ← اطلاعات کشاورز ← بازدید مزرعه ← ثبت وضعیت.
  نگاشت statusCode → مرحله: پرونده‌ی تازه‌تخصیص در «بررسی درخواست» است؛
  بعد از تأیید اطلاعات در «اطلاعات کشاورز»؛ با ست‌شدن زمان در «بازدید مزرعه» و
  پس از ثبت گزارش در «ثبت وضعیت».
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
      {/* سربرگ فریم فیگما: دکمه بک راست + عنوان وسط + بج کد رهگیری چپ */}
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
      <p className="mt-1.5 text-right text-xs leading-relaxed text-muted">اطلاعات کشاورز، مزرعه و درخواست‌های حمایت را بررسی کنید.</p>

      {/* نوار مراحل — وضعیت فعلی پرونده در جریان بررسی کارشناس */}
      <Stepper
        title={`مرحله ${FLOW_STEPS[stage]}`}
        steps={FLOW_STEPS}
        activeIndex={stage}
        className="mt-4"
        trailing={{ label: 'ثبت بازدید', href: `#/visit/${r.id}` }}
      />

      {/* اطلاعات کشاورز */}
      <section className="mt-4 rounded-[22px] bg-white p-4 shadow-soft ring-1 ring-black/[0.04]">
        <div className="flex items-center justify-start gap-2.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-brand-100 text-brand-700 ring-1 ring-brand-200/60">
            <User className="size-5" />
          </span>
          <div className="text-right">
            <h2 className="text-sm font-black">اطلاعات کشاورز</h2>
            <p className="mt-0.5 text-[11px] text-muted">مشخصات فردی و راه ارتباطی</p>
          </div>
        </div>
        <div className="mt-2">
          <Row label="نام و نام خانوادگی">{r.farmerFullName}</Row>
          {r.farmerNationalId && <Row label="کد ملی">{faDigits(r.farmerNationalId)}</Row>}
          <Row label="تلفن همراه">
            <a href={`tel:${r.farmerMobile}`} className="inline-flex items-center gap-1.5 font-mono text-brand-700" dir="ltr">
              <Phone className="size-3.5" />
              {faMobile(r.farmerMobile)}
            </a>
          </Row>
          <Row label="موقعیت مزرعه">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5 text-muted" />
              {r.landAddress}
            </span>
          </Row>
          <Row label="تاریخ ثبت" last>{faDate(r.createdAtUtc)}</Row>
        </div>
      </section>

      {/* مزرعه و درخواست */}
      <section className="mt-3 rounded-[22px] bg-white p-4 shadow-soft ring-1 ring-black/[0.04]">
        <div className="flex items-center justify-start gap-2.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-gold-100 text-gold-600 ring-1 ring-gold-300/50">
            <Wheat className="size-5" />
          </span>
          <div className="text-right">
            <h2 className="text-sm font-black">مزرعه و درخواست</h2>
            <p className="mt-0.5 text-[11px] text-muted">مساحت زمین، محصول و نیازهای اعلام‌شده</p>
          </div>
        </div>
        <div className="mt-2">
          <Row label="مساحت کل">
            <span className="inline-flex items-center gap-1.5">
              <Layers className="size-3.5 text-muted" />
              {faNum(r.totalAreaHectares)} هکتار
            </span>
          </Row>
          <Row label="مساحت گندم">{faNum(r.wheatAreaHectares)} هکتار</Row>
          {/* فیلدهای اختصاصی جزئیات — تا وقتی بک‌اند نداده باشد مخفی می‌مانند */}
          {r.cropTitle && <Row label="نوع محصول">{r.cropTitle}</Row>}
          {r.plantedAtUtc && <Row label="تاریخ کاشت">{faDate(r.plantedAtUtc)}</Row>}
          {hasCoords && (
            <Row label="مختصات جغرافیایی">
              <span className="font-mono text-xs" dir="ltr">{r.latitude}, {r.longitude}</span>
            </Row>
          )}
          <Row label="نیازهای اعلام‌شده">
            {r.needTitles?.length > 0 ? r.needTitles.join('، ') : '—'}
          </Row>
          <Row label="وضعیت فعلی">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="size-3.5 text-muted" />
              {r.statusTitle}
            </span>
          </Row>
          {r.nextVisitAtUtc && <Row label="زمان بازدید ثبت‌شده">{faDateTime(r.nextVisitAtUtc)}</Row>}
          <Row label="تاریخ تخصیص">{faDateTime(r.assignedAtUtc)}</Row>
          <Row label="کد رهگیری" last>
            <span className="font-mono" dir="ltr">{r.trackingCode}</span>
          </Row>
        </div>
      </section>

      {/* نوار اکشن — ورود به جریان ثبت بازدید + مسیریابی */}
      <div className="mt-4 grid gap-2">
        <Button variant="primary" full size="lg" icon={CalendarPlus} onClick={() => (window.location.hash = `#/visit/${r.id}`)}>
          ثبت بازدید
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
