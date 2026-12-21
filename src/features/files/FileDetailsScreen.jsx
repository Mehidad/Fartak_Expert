/*
  FileDetailsScreen — صفحه جزئیات پرونده (مسیر: #/file/{id})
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
}

export default function FileDetailsScreen({ id }) {
  const [state, setState] = useState({ loading: true, request: null, error: null })

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        /* نسخه اول: پیدا کردن پرونده بین همه پرونده‌ها (endpoint جزئیات در فاز بعد) */
        const res = await data.myRequests(1, 100)
        const request = res.items.find((r) => String(r.id) === String(id)) ?? null
        if (!alive) return
        if (!request) {
          setState({ loading: false, request: null, error: new Error('پرونده پیدا نشد') })
        } else {
          setState({ loading: false, request, error: null })
        }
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
  const stage = STAGE_BY_STATUS[r.statusCode] ?? 0

  return (
    <>
      {/* سربرگ مثل فریم «جزئیات پرونده» فیگما: دکمه بازگشت + عنوان + کد رهگیری */}
      <div className="flex items-start justify-between gap-3">
        <a
          href="#/files"
          aria-label="بازگشت"
          className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-white text-ink shadow-sm"
        >
          <ArrowLeft className="size-5" />
        </a>
        <div className="text-right">
          <div className="flex items-center justify-end gap-2">
            <h1 className="text-lg font-black">جزئیات پرونده</h1>
            <Badge tone="green" className="font-mono" dir="ltr">{r.trackingCode}</Badge>
          </div>
          <p className="mt-1 text-xs text-muted">اطلاعات کشاورز، مزرعه و درخواست حمایت را بررسی کنید.</p>
        </div>
      </div>

      {/* نوار مراحل — همان استپری که در همه صفحه‌های چندمرحله‌ای استفاده می‌شود */}
      <Stepper
        title={`مرحله ${FLOW_STEPS[stage]}`}
        steps={FLOW_STEPS}
        activeIndex={stage}
        className="mt-4"
        trailing={{ label: 'نمایش مرحله کشاورز' }}
      />

      {/* اطلاعات کشاورز */}
      <section className="mt-4 rounded-3xl bg-white p-4 shadow-sm">
        <div className="flex items-center justify-end gap-2.5">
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
          <Row label="تاریخ ثبت">{faDate(r.createdAtUtc)}</Row>
        </div>
      </section>

      {/* مزرعه و درخواست */}
      <section className="mt-3 rounded-3xl bg-white p-4 shadow-sm">
        <div className="flex items-center justify-end gap-2.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-100 text-gold-600">
            <Wheat className="size-5" />
          </span>
          <div className="text-right">
            <h2 className="text-sm font-black">مزرعه و درخواست</h2>
            <p className="text-[11px] text-muted">مساحت زمین و نیازهای اعلام‌شده</p>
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
          </Row>
          <Row label="وضعیت فعلی">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="size-3.5 text-muted" />
              {r.statusTitle}
            </span>
          </Row>
          <Row label="تاریخ تخصیص">{faDateTime(r.assignedAtUtc)}</Row>
          <Row label="کد رهگیری">
            <span className="font-mono" dir="ltr">{r.trackingCode}</span>
          </Row>
        </div>
      </section>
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
