/*
  FileDetailsScreen — صفحه جزئیات پرونده (مسیر: #/file/{id})
<<<<<<< HEAD
  نسخه اول از روی فیلدهای لیست ساخته شده (بک‌اند هنوز endpoint اختصاصی
  جزئیات کارشناس ندارد — در فاز بعدی فقط منبع داده عوض می‌شود).
  بالای صفحه Stepper قرار دارد: وضعیت فعلی پرونده در چرخه بررسی کارشناس.
*/
import { useEffect, useState } from 'react'
import { ArrowLeft, User, Phone, MapPin, Wheat, Layers, FileText } from 'lucide-react'
import Stepper from '../../components/ui/Stepper.jsx'
import { Badge } from '../../components/ui'
import { data } from '../../lib/provider'
import { fa, faNum, faMobile, faDate, faDateTime } from '../../utils/format'

/*
  مراحل بررسی پرونده توسط کارشناس — مطابق فریم‌های فیگما
  (بررسی درخواست ← زمان بازدید ← چک‌لیست بازدید ← ثبت وضعیت).
  نگاشت statusCode → مرحله فعلاً موقت است؛ در فاز بعدی با جدول وضعیت‌های
  بک‌اند دقیق می‌شود.
*/
const FLOW_STEPS = ['بررسی درخواست', 'زمان بازدید', 'چک‌لیست بازدید', 'ثبت وضعیت']
const STAGE_BY_STATUS = {
  assigned: 0,
  visit_scheduled: 1,
  in_visit: 2,
  reporting: 3,
=======
  به‌روزرسانی دقیق مطابق فریم «جزئیات پرونده» فیگما:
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
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
}

export default function FileDetailsScreen({ id }) {
  const [state, setState] = useState({ loading: true, request: null, error: null })

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
<<<<<<< HEAD
        /* نسخه اول: پیدا کردن پرونده بین همه پرونده‌ها (endpoint جزئیات در فاز بعد) */
        const res = await data.myRequests(1, 100)
        const request = res.items.find((r) => String(r.id) === String(id)) ?? null
        if (!alive) return
        if (!request) {
          setState({ loading: false, request: null, error: new Error('پرونده پیدا نشد') })
        } else {
          setState({ loading: false, request, error: null })
        }
=======
        const request = await data.fileDetail(id)
        if (alive) setState({ loading: false, request, error: null })
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
      } catch (error) {
        if (alive) setState({ loading: false, request: null, error })
      }
    })()
    return () => {
      alive = false
    }
  }, [id])

  if (state.loading) return <div className="h-64 animate-pulse rounded-3xl bg-white/70" />

  if (state.error || !state.request) {
    return (
      <div className="mt-16 rounded-3xl bg-white p-6 text-center shadow-sm">
        <h2 className="text-sm font-black">این پرونده در دسترس نیست</h2>
        <p className="mt-2 text-xs text-muted">{state.error?.message}</p>
        <a href="#/files" className="mt-4 inline-block rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white">
          بازگشت به پرونده‌ها
        </a>
      </div>
    )
  }

  const r = state.request
<<<<<<< HEAD
  const stage = STAGE_BY_STATUS[r.statusCode] ?? 0

  return (
    <>
      {/* سربرگ مثل فریم «جزئیات پرونده» فیگما: دکمه بازگشت + عنوان + کد رهگیری */}
      <div className="flex items-start justify-between gap-3">
=======
  const stage = stageOf(r)
  const hasCoords = r.latitude != null && r.longitude != null
  const mapsUrl = hasCoords
    ? `https://www.google.com/maps/search/?api=1&query=${r.latitude},${r.longitude}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.landAddress ?? '')}`

  return (
    <>
      {/* سربرگ فریم فیگما: دکمه بک راست + عنوان وسط + بج کد رهگیری چپ */}
      <div className="flex items-center justify-between gap-3">
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
        <a
          href="#/files"
          aria-label="بازگشت"
          className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-white text-ink shadow-sm"
        >
          <ArrowLeft className="size-5" />
        </a>
<<<<<<< HEAD
        <div className="text-right">
          <div className="flex items-center justify-end gap-2">
            <h1 className="text-lg font-black">جزئیات پرونده</h1>
            <Badge tone="green" className="font-mono" dir="ltr">{r.trackingCode}</Badge>
          </div>
          <p className="mt-1 text-xs text-muted">اطلاعات کشاورز، مزرعه و درخواست حمایت را بررسی کنید.</p>
        </div>
      </div>

      {/* نوار مراحل — همان استپری که در همه صفحه‌های چندمرحله‌ای استفاده می‌شود */}
=======
        <h1 className="text-lg font-black">جزئیات پرونده</h1>
        <Badge tone="green" className="max-w-40 truncate font-mono" dir="ltr">{r.trackingCode}</Badge>
      </div>
      <p className="mt-1.5 text-right text-xs leading-relaxed text-muted">اطلاعات کشاورز، مزرعه و درخواست‌های حمایت را بررسی کنید.</p>

      {/* نوار مراحل — وضعیت فعلی پرونده در جریان بررسی کارشناس */}
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
      <Stepper
        title={`مرحله ${FLOW_STEPS[stage]}`}
        steps={FLOW_STEPS}
        activeIndex={stage}
        className="mt-4"
<<<<<<< HEAD
        trailing={{ label: 'نمایش مرحله کشاورز' }}
=======
        trailing={{ label: 'ثبت بازدید', href: `#/visit/${r.id}` }}
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
      />

      {/* اطلاعات کشاورز */}
      <section className="mt-4 rounded-3xl bg-white p-4 shadow-sm">
<<<<<<< HEAD
        <div className="flex items-center justify-end gap-2.5">
=======
        <div className="flex items-center justify-start gap-2.5">
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-700">
            <User className="size-5" />
          </span>
          <div className="text-right">
            <h2 className="text-sm font-black">اطلاعات کشاورز</h2>
            <p className="text-[11px] text-muted">مشخصات فردی و راه ارتباطی</p>
          </div>
        </div>
        <div className="mt-2">
          <Row label="نام و نام خانوادگی">{r.farmerFullName}</Row>
<<<<<<< HEAD
=======
          {r.farmerNationalId && <Row label="کد ملی">{faDigits(r.farmerNationalId)}</Row>}
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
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
<<<<<<< HEAD
          <Row label="تاریخ ثبت">{faDate(r.createdAtUtc)}</Row>
=======
          <Row label="تاریخ ثبت" last>{faDate(r.createdAtUtc)}</Row>
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
        </div>
      </section>

      {/* مزرعه و درخواست */}
      <section className="mt-3 rounded-3xl bg-white p-4 shadow-sm">
<<<<<<< HEAD
        <div className="flex items-center justify-end gap-2.5">
=======
        <div className="flex items-center justify-start gap-2.5">
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-100 text-gold-600">
            <Wheat className="size-5" />
          </span>
          <div className="text-right">
            <h2 className="text-sm font-black">مزرعه و درخواست</h2>
<<<<<<< HEAD
            <p className="text-[11px] text-muted">مساحت زمین و نیازهای اعلام‌شده</p>
=======
            <p className="text-[11px] text-muted">مساحت زمین، محصول و نیازهای اعلام‌شده</p>
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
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
<<<<<<< HEAD
          <Row label="نیازهای اعلام‌شده">
            {r.needTitles?.length > 0 ? (
              <span className="flex flex-wrap gap-1.5">
                {r.needTitles.map((n) => (
                  <Badge key={n} tone="gray">{n}</Badge>
                ))}
              </span>
            ) : (
              '—'
            )}
=======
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
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
          </Row>
          <Row label="وضعیت فعلی">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="size-3.5 text-muted" />
              {r.statusTitle}
            </span>
          </Row>
<<<<<<< HEAD
          <Row label="تاریخ تخصیص">{faDateTime(r.assignedAtUtc)}</Row>
          <Row label="کد رهگیری">
=======
          {r.nextVisitAtUtc && <Row label="زمان بازدید ثبت‌شده">{faDateTime(r.nextVisitAtUtc)}</Row>}
          <Row label="تاریخ تخصیص">{faDateTime(r.assignedAtUtc)}</Row>
          <Row label="کد رهگیری" last>
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
            <span className="font-mono" dir="ltr">{r.trackingCode}</span>
          </Row>
        </div>
      </section>
<<<<<<< HEAD
=======

      {/* نوار اکشن — ورود به جریان ثبت بازدید + مسیریابی */}
      <div className="mt-4 grid gap-2">
        <Button variant="primary" full size="lg" icon={CalendarPlus} onClick={() => (window.location.hash = `#/visit/${r.id}`)}>
          ثبت بازدید
        </Button>
        <Button variant="secondary" full icon={Navigation} onClick={() => window.open(mapsUrl, '_blank')}>
          مسیریابی مزرعه
        </Button>
      </div>
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
    </>
  )
}

/* ردیف اطلاعات: برچسب خاکستری بالا، مقدار بولد پایین — مثل کارت فیگما */
function Row({ label, children }) {
  return (
    <div className="border-t border-line py-3 text-right first:border-t-0">
      <p className="text-xs text-muted">{label}</p>
      <div className="mt-1 text-sm font-bold">{children}</div>
    </div>
  )
}
