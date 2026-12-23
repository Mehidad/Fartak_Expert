/*
  VisitWizardScreen — جریان کامل «ثبت بازدید» در ۴ فرم فیگما:
    ۱) ثبت وضعیت        ۲) زمان بازدید        ۳) بررسی اطلاعات        ۴) چک‌لیست بازدید
  مسیر: #/visit/{fileId} (و ?step=2 برای پرش مستقیم مثل «تغییر زمان» از داشبورد)

  سربرگ هر فریم: دکمه بک دایره‌ای (طبق نظر طراح) + عنوان مرحله + Stepper.
  دکمه بک: در فرم ۱ به جزئیات پرونده برمی‌گردد؛ در بقیه یک مرحله عقب می‌رود.
*/
import { useEffect, useState } from 'react'
import { ArrowRight, CheckCircle2, ClipboardList } from 'lucide-react'
import Stepper from '../../components/ui/Stepper.jsx'
import { Button } from '../../components/ui'
import { data, isDemoMode } from '../../lib/provider'
import { CHECKLIST_ITEMS, GROWTH_STAGES, faVisitSlot, tehranDay, tehranSlotToUtcIso } from './constants'
import StatusStep from './StatusStep.jsx'
import ScheduleStep from './ScheduleStep.jsx'
import ReviewStep from './ReviewStep.jsx'
import ChecklistStep from './ChecklistStep.jsx'

const STEPS = ['ثبت وضعیت', 'زمان بازدید', 'بررسی اطلاعات', 'چک‌لیست بازدید']

const TITLES = [
  { title: 'ثبت وضعیت مزرعه', subtitle: 'وضعیت فعلی مزرعه و مرحله رشد محصول را ثبت کنید.' },
  { title: 'زمان‌بندی بازدید', subtitle: 'برای مزرعه این کشاورز، برنامه بازدید را ثبت کنید.' },
  { title: 'بررسی و تأیید اطلاعات کشاورز', subtitle: 'اطلاعات مزرعه، نیازهای کاشت و محصول را یک‌جا بررسی کنید.' },
  { title: 'چک‌لیست بازدید میدانی', subtitle: 'موارد بازدید را تکمیل و گزارش نهایی را ثبت کنید.' },
]

/* payload نهایی مطابق قرارداد POST /api/experts/me/requests/{id}/visits */
function buildPayload(form, request) {
  const stage = GROWTH_STAGES.find((s) => s.code === form.growthStage)
  return {
    /* فرم ۱ */
    growthStageCode: stage?.code ?? null,
    growthStageTitle: stage?.title ?? null,
    statusNotes: form.statusNotes || null,
    /* فرم ۲ */
    scheduledAtUtc: form.scheduledAtUtc,
    visitKind: form.visitKind,
    visitNeedKeys: form.visitNeeds,
    /* فرم ۳ */
    reviewNotes: form.reviewNotes || null,
    /* فرم ۴ */
    checklistItems: form.checklist.map((item) => ({ key: item.key, checked: item.checked, condition: item.condition ?? null })),
    checklistNotes: form.checklistNotes || null,
    /* عکس‌ها: تا وقتی endpoint آپلود آماده نشده، base64 داخل خود ثبت می‌رود */
    photos: form.photos.map((p) => ({
      fileName: p.fileName,
      contentType: p.contentType,
      dataBase64: String(p.dataUrl).split(',')[1] ?? null,
    })),
    /* زمینه برای گزارش بک‌اند */
    trackingCode: request?.trackingCode ?? null,
  }
}

export default function VisitWizardScreen({ id, query = '' }) {
  const [state, setState] = useState({ loading: true, request: null, error: null })
  const [step, setStep] = useState(() => {
    const q = new URLSearchParams(query)
    const s = Number(q.get('step') ?? 1)
    return Number.isFinite(s) && s >= 1 && s <= 4 ? s - 1 : 0
  })
  const [form, setForm] = useState({
    growthStage: null,
    statusNotes: '',
    scheduledDay: null,
    scheduledHour: null,
    scheduledAtUtc: null,
    visitKind: 'in_person',
    visitNeeds: [],
    reviewNotes: '',
    checklist: [],
    checklistNotes: '',
    photos: [],
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [result, setResult] = useState(null)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const request = await data.fileDetail(id)
        if (!alive) return
        setState({ loading: false, request, error: null })
        /* چک‌لیست از همان ابتدا آماده باشد (ورود مستقیم به فرم ۴ با ?step=4 هم درست کار کند) */
        setForm((f) => f.checklist.length > 0 ? f : { ...f, checklist: CHECKLIST_ITEMS.map((i) => ({ key: i.key, checked: false, condition: null })) })
      } catch (error) {
        if (alive) setState({ loading: false, request: null, error })
      }
    })()
    return () => {
      alive = false
    }
  }, [id])

  /* دکمه بک — طبق نظر طراح بالای همه فرم‌ها */
  const goBack = () => {
    if (step === 0) window.location.hash = `#/file/${id}`
    else setStep(step - 1)
  }

  /* ادامه به فرم ۳: تبدیل روز/ساعت تهران به UTC و ذخیره در فرم */
  const finishSchedule = () => {
    const iso = form.scheduledDay != null && form.scheduledHour != null
      ? tehranSlotToUtcIso(tehranDay(form.scheduledDay), form.scheduledHour)
      : null
    setForm((f) => ({ ...f, scheduledAtUtc: iso }))
    setStep(2)
  }

  const goReview = () => setStep(3)

  const submit = async () => {
    setSubmitting(true)
    setSubmitError(null)
    try {
      const payload = buildPayload(form, state.request)
      const res = await data.createVisit(id, payload)
      setResult(res ?? {})
    } catch (error) {
      setSubmitError(error?.message ?? 'ثبت بازدید ممکن نشد؛ دوباره تلاش کنید.')
    } finally {
      setSubmitting(false)
    }
  }

  if (state.loading) return <div className="h-64 animate-pulse rounded-3xl bg-white/70" />

  if (state.error || !state.request) {
    return (
      <div className="mt-16 rounded-3xl bg-white p-6 text-center shadow-sm">
        <h2 className="text-sm font-black">این پرونده در دسترس نیست</h2>
        <p className="mt-2 text-xs text-muted">{state.error?.message}</p>
        <a href="#/dashboard" className="mt-4 inline-block rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white">
          بازگشت به پیشخوان
        </a>
      </div>
    )
  }

  /* صفحه موفقیت پس از ثبت نهایی */
  if (result) {
    const stageTitle = GROWTH_STAGES.find((s) => s.code === form.growthStage)?.title
    return (
      <div className="mt-10 rounded-3xl bg-white p-6 text-center shadow-sm">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-100 text-brand-700">
          <CheckCircle2 className="size-9" />
        </span>
        <h1 className="mt-4 text-lg font-black">بازدید با موفقیت ثبت شد</h1>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          گزارش بازدید پرونده <span className="font-mono font-bold" dir="ltr">{state.request.trackingCode}</span> ثبت شد
          {stageTitle ? `؛ مرحله رشد «${stageTitle}»` : ''}.
        </p>

        {form.scheduledAtUtc && (
          <p className="mt-3 rounded-2xl bg-brand-50 px-4 py-3 text-xs font-bold text-brand-700">
            زمان بازدید: {faVisitSlot(form.scheduledAtUtc)}
          </p>
        )}

        {/* وقتی بک‌اند هنوز endpoint ثبت بازدید را ندارد (۴۰۴) — ثبت فقط محلی است */}
        {result.backendReady === false && !isDemoMode() && (
          <p className="mt-3 rounded-2xl bg-gold-100 px-4 py-3 text-[11px] font-bold leading-relaxed text-gold-700">
            توجه: endpoint ثبت بازدید هنوز روی بک‌اند آماده نیست و این ثبت فقط در مرورگر ذخیره شد.
          </p>
        )}

        <div className="mt-5 grid gap-2">
          <Button variant="primary" full size="lg" icon={ClipboardList} onClick={() => (window.location.hash = '#/dashboard')}>
            بازگشت به پیشخوان
          </Button>
          <Button variant="secondary" full onClick={() => (window.location.hash = `#/file/${id}`)}>
            مشاهده پرونده
          </Button>
        </div>
      </div>
    )
  }

  const head = TITLES[step]

  return (
    <>
      {/* سربرگ فریم‌های فیگما: عنوان راست + دکمه بک دایره‌ای چپ */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 text-right">
          <p className="text-[11px] text-muted">درخواست تخصیص نهاده کشاورزی</p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-black">{head.title}</h1>
            <span className="rounded-full bg-brand-100 px-3 py-1 font-mono text-[10px] font-bold text-brand-700" dir="ltr">
              {state.request.trackingCode}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">{head.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={goBack}
          aria-label="بازگشت"
          className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-white text-ink shadow-sm transition active:scale-95"
        >
          <ArrowRight className="size-5" />
        </button>
      </div>

      <Stepper title={`مرحله ${STEPS[step]}`} steps={STEPS} activeIndex={step} className="mt-4" />

      <div className="mt-4">
        {step === 0 && <StatusStep form={form} setForm={setForm} request={state.request} onNext={() => setStep(1)} />}
        {step === 1 && <ScheduleStep form={form} setForm={setForm} request={state.request} onNext={finishSchedule} />}
        {step === 2 && <ReviewStep form={form} setForm={setForm} request={state.request} onBack={() => setStep(0)} onNext={goReview} />}
        {step === 3 && (
          <ChecklistStep form={form} setForm={setForm} submitting={submitting} submitError={submitError} onSubmit={submit} />
        )}
      </div>
    </>
  )
}
