/*
  VisitWizardScreen — جریان «ثبت بازدید» در دو فازِ جدا (مطابق منطق میدانی و فریم‌های فیگما):

    فاز ۱ — ثبت وضعیت و زمان‌بندی (قبل از بازدید مزرعه):
      ۱) ثبت وضعیت   ۲) زمان بازدید   ۳) بررسی اطلاعات
      → «تأیید و ثبت زمان‌بندی بازدید» یک POST با چک‌لیست خالی می‌زند
        (یعنی: زمان‌بندی ثبت شد؛ گزارش در انتظار بازدید میدانی).

    فاز ۲ — گزارش بازدید میدانی (پس از بازدید حضوری از مزرعه):
      ۴) چک‌لیست بازدید → «ثبت نهایی و بازگشت به پیشخوان»
      ورود مستقیم: از داشبورد پروندهٔ زمان‌بندی‌شده (#/visit/{id}?step=4)

  ذخیرهٔ خودکار (UX): هر تغییر فرم ۶۰۰ms بعد در localStorage ذخیره می‌شود؛
  با قطع اینترنت یا بستن صفحه هیچ‌چیز از دست نمی‌رود و در ورود بعدی با بنر
  «گزارش ناتمام بازیابی شد» ادامه پیدا می‌کند. پیش‌نویس بعد از ثبت نهایی پاک می‌شود.

  اعلان کشاورز/ایجنت: با ثبت فاز ۱، متن توضیح مختصر (farmerNotice — قالب خودکار
  یا ویرایش‌شدهٔ کارشناس) در payload می‌رود تا بک‌اند برای کشاورز و ایجنت کشاورز
  بفرستد؛ صفحهٔ موفقیت همان پیام و وضعیت تأیید هر دو را نشان می‌دهد.

  سربرگ هر فریم: دکمه بک دایره‌ای (طبق نظر طراح) + عنوان مرحله + Stepper.
  دکمه بک: در فرم ۱ به جزئیات پرونده برمی‌گردد؛ در بقیه یک مرحله عقب می‌رود.
*/
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, CalendarCheck, CheckCircle2, ClipboardList, History, MessageSquareText, RotateCcw, Save, WifiOff, X } from 'lucide-react'
import Stepper from '../../components/ui/Stepper.jsx'
import { Button } from '../../components/ui'
import { data, isDemoMode } from '../../lib/provider'
import { clearVisitDraft, loadVisitDraft, saveVisitDraft, tehranDayKey, useOnlineStatus } from '../../lib/visitDraft'
import { faTime, relativeTime } from '../../utils/format'
import { CHECKLIST_ITEMS, GROWTH_STAGES, faVisitSlot, tehranDay, tehranSlotToUtcIso, effectiveFarmerNotice } from './constants'
import StatusStep from './StatusStep.jsx'
import ScheduleStep from './ScheduleStep.jsx'
import ReviewStep from './ReviewStep.jsx'
import ChecklistStep from './ChecklistStep.jsx'

const STEPS = ['ثبت وضعیت', 'زمان بازدید', 'بررسی اطلاعات', 'چک‌لیست بازدید']

const TITLES = [
  { title: 'ثبت وضعیت مزرعه', subtitle: 'وضعیت فعلی مزرعه و مرحله رشد محصول را ثبت کنید.' },
  { title: 'زمان‌بندی بازدید', subtitle: 'برای مزرعه این کشاورز، برنامه بازدید را ثبت کنید.' },
  { title: 'بررسی و تأیید اطلاعات کشاورز', subtitle: 'اطلاعات مزرعه، نیازهای کاشت و محصول را یک‌جا بررسی کنید.' },
  { title: 'گزارش چک‌لیست بازدید میدانی', subtitle: 'پس از بازدید حضوری از مزرعه، ارزیابی‌ها و گزارش نهایی را ثبت کنید.' },
]

const EMPTY_FORM = {
  growthStage: null,
  statusNotes: '',
  scheduledDay: null,
  scheduledHour: null,
  scheduledAtUtc: null,
  visitKind: 'in_person',
  visitNeeds: [],
  farmerNotice: '',
  farmerNoticeEdited: false,
  reviewNotes: '',
  checklist: [],
  checklistNotes: '',
  photos: [],
}

const freshForm = () => ({
  ...EMPTY_FORM,
  checklist: CHECKLIST_ITEMS.map((i) => ({ key: i.key, checked: false, condition: null })),
})

/* آیا پیش‌نویس محتوای واقعی دارد؟ (پیش‌نویس تقریباً خالی بنر «بازیابی» نمی‌گیرد) */
const hasContent = (f = {}) =>
  Boolean(
    f.growthStage ||
      f.statusNotes ||
      f.scheduledAtUtc ||
      f.reviewNotes ||
      f.checklistNotes ||
      f.visitNeeds?.length ||
      f.photos?.length ||
      f.checklist?.some((c) => c.checked),
  )

/*
  ورود به ویزارد به ترتیب اولویت:
  ۱) ?step=N صریح (مثل «تغییر زمان» یا «چک‌لیست بازدید» داشبورد)
  ۲) پیش‌نویس ذخیره‌شدهٔ همان پرونده (ادامهٔ کار ناتمام) — اگر زمان‌بندی کامل شده
     باشد، مستقیم گزارش چک‌لیست؛ در غیر این صورت همان مرحلهٔ ناتمام
  ۳) بدون پیش‌نویس: فرم ۱ (پروندهٔ زمان‌بندی‌شده بعد از لود در useEffect می‌رود فرم ۴)
*/
function initialEntry(id, query) {
  const q = new URLSearchParams(query)
  const explicit = Number(q.get('step') ?? NaN)
  if (Number.isFinite(explicit) && explicit >= 1 && explicit <= 4) {
    return { fromUrl: true, step: explicit - 1, draft: null }
  }
  const draft = loadVisitDraft(id)
  if (draft && hasContent(draft.form)) {
    const form = { ...freshForm(), ...draft.form }
    /* پیش‌نویسِ روزهای قبل: ایندکس چیپ‌های «روز/ساعت» دیگر معتبر نیست */
    if (draft.dayKey !== tehranDayKey()) {
      form.scheduledDay = null
      form.scheduledHour = null
    }
    return {
      fromUrl: false,
      step: form.scheduledAtUtc ? 3 : Math.min(Math.max(Number(draft.step) || 0, 0), 3),
      draft,
    }
  }
  return { fromUrl: false, step: 0, draft: null }
}

/* payload نهایی مطابق قرارداد POST /api/experts/me/requests/{id}/visits */
function buildPayload(form, request) {
  const stage = GROWTH_STAGES.find((s) => s.code === form.growthStage)
  return {
    /* فرم ۱ */
    growthStageCode: stage?.code ?? null,
    growthStageTitle: stage?.title ?? null,
    statusNotes: form.statusNotes || null,
    /* فرم ۲ — اگر در همین نشست انتخاب نشده، از زمان‌بندی ثبت‌شدهٔ پرونده */
    scheduledAtUtc: form.scheduledAtUtc ?? request?.nextVisitAtUtc ?? null,
    visitKind: form.visitKind,
    visitNeedKeys: form.visitNeeds,
    /* پیام توضیح مختصر برای کشاورز و ایجنت کشاورز — با ثبت زمان ارسال می‌شود */
    farmerNotice: effectiveFarmerNotice(form, request) || null,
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

/* پیام خطای ثبت — خطای شبکه با اطمینان‌بخشیِ «دیتا ذخیره شده» */
const submitErrorText = (error, fallback) =>
  error?.isNetworkError
    ? 'اتصال به سرور برقرار نشد؛ اما همهٔ اطلاعات روی همین دستگاه ذخیره شده و هیچ‌چیز از دست نمی‌رود. دوباره تلاش کنید.'
    : error?.message ?? fallback

export default function VisitWizardScreen({ id, query = '' }) {
  const [entry] = useState(() => initialEntry(id, query))
  const [state, setState] = useState({ loading: true, request: null, error: null })
  const [step, setStep] = useState(entry.step)
  const [form, setForm] = useState(entry.draft?.form ?? freshForm())
  const [restored, setRestored] = useState(Boolean(entry.draft))
  const [resumeDismissed, setResumeDismissed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null) /* رشتهٔ آمادهٔ نمایش */
  const [result, setResult] = useState(null) /* { kind: 'scheduled' | 'report', backendReady, approvals } */
  const [lastSavedAt, setLastSavedAt] = useState(entry.draft?.savedAt ?? null)
  const online = useOnlineStatus()
  const skipAutosave = useRef(false)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const request = await data.fileDetail(id)
        if (!alive) return
        setState({ loading: false, request, error: null })
        /* چک‌لیست از همان ابتدا آماده باشد (ورود مستقیم به فرم ۴ هم درست کار کند) */
        setForm((f) => (f.checklist.length > 0 ? f : { ...f, checklist: CHECKLIST_ITEMS.map((i) => ({ key: i.key, checked: false, condition: null })) }))
        /* بدون پرش صریح و بدون پیش‌نویس: پروندهٔ زمان‌بندی‌شده مستقیم گزارش چک‌لیست */
        if (!entry.fromUrl && !entry.draft && (request.nextVisitAtUtc || request.statusCode === 'visit_scheduled')) {
          setStep(3)
        }
      } catch (error) {
        if (alive) setState({ loading: false, request: null, error })
      }
    })()
    return () => {
      alive = false
    }
  }, [id])

  /* پرش صریح با ?step=N (مثل «تغییر زمان» داشبورد) — حتی وقتی ویزارد از قبل باز است */
  useEffect(() => {
    const q = new URLSearchParams(query)
    const explicit = Number(q.get('step') ?? NaN)
    if (Number.isFinite(explicit) && explicit >= 1 && explicit <= 4) setStep(explicit - 1)
  }, [query])

  /* ذخیرهٔ خودکار پیش‌نویس — ۶۰۰ms بعد از آخرین تغییر؛ حتی وقتی اینترنت قطع است */
  useEffect(() => {
    if (state.loading || !state.request || result) return
    if (skipAutosave.current) {
      skipAutosave.current = false
      return
    }
    const t = setTimeout(() => {
      const savedAt = new Date().toISOString()
      if (saveVisitDraft(id, { step, form, savedAt, dayKey: tehranDayKey() })) setLastSavedAt(savedAt)
    }, 600)
    return () => clearTimeout(t)
  }, [form, step, result, state.loading, state.request, id])

  /* دکمه بک — طبق نظر طراح بالای همه فرم‌ها */
  const goBack = () => {
    if (step === 0) window.location.hash = `#/file/${id}`
    else setStep(step - 1)
  }

  /* ادامهٔ فرم ۲ → ۳: تبدیل روز/ساعت تهران به UTC و ذخیره در فرم */
  const finishSchedule = () => {
    const iso =
      form.scheduledDay != null && form.scheduledHour != null
        ? tehranSlotToUtcIso(tehranDay(form.scheduledDay), form.scheduledHour)
        : form.scheduledAtUtc
    setForm((f) => ({ ...f, scheduledAtUtc: iso }))
    setStep(2)
  }

  /* ثبت فاز ۱ — زمان‌بندی بازدید (چک‌لیست خالی = «گزارش در انتظار بازدید میدانی») */
  const submitSchedule = async () => {
    setSubmitting(true)
    setSubmitError(null)
    try {
      const payload = { ...buildPayload(form, state.request), checklistItems: [], checklistNotes: null, photos: [] }
      const res = await data.createVisit(id, payload)
      const savedAt = new Date().toISOString()
      /* پیش‌نویس با وضعیت «زمان‌بندی‌شده» می‌ماند تا گزارش چک‌لیست بعداً ادامه یابد */
      saveVisitDraft(id, { step: 3, form, savedAt, dayKey: tehranDayKey() })
      setLastSavedAt(savedAt)
      skipAutosave.current = true
      setResult({ kind: 'scheduled', backendReady: res?.backendReady, approvals: res?.approvals ?? null })
    } catch (error) {
      setSubmitError(submitErrorText(error, 'ثبت زمان‌بندی ممکن نشد؛ دوباره تلاش کنید.'))
    } finally {
      setSubmitting(false)
    }
  }

  /* ثبت نهایی فاز ۲ — گزارش کامل بازدید میدانی؛ در موفقیت پیش‌نویس پاک می‌شود */
  const submitReport = async () => {
    setSubmitting(true)
    setSubmitError(null)
    try {
      const payload = buildPayload(form, state.request)
      const res = await data.createVisit(id, payload)
      clearVisitDraft(id)
      setRestored(false)
      setResult({ kind: 'report', backendReady: res?.backendReady })
    } catch (error) {
      setSubmitError(submitErrorText(error, 'ثبت گزارش ممکن نشد؛ دوباره تلاش کنید.'))
    } finally {
      setSubmitting(false)
    }
  }

  /* «شروع از نو» — دور ریختن پیش‌نویس و برگشتن به فرم ۱ */
  const restart = () => {
    clearVisitDraft(id)
    setForm(freshForm())
    setStep(0)
    setRestored(false)
    setResumeDismissed(false)
    setLastSavedAt(null)
    setSubmitError(null)
  }

  if (state.loading) return <div className="h-64 animate-pulse rounded-[22px] bg-gradient-to-l from-white to-white/40" />

  if (state.error || !state.request) {
    return (
      <div className="mt-16 rounded-[22px] bg-white p-6 text-center shadow-soft ring-1 ring-black/[0.04]">
        <h2 className="text-sm font-black">این پرونده در دسترس نیست</h2>
        <p className="mt-2 text-xs text-muted">{state.error?.message}</p>
        <a href="#/dashboard" className="mt-4 inline-block rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white shadow-[0_8px_20px_-10px_rgba(25,98,63,0.55)]">
          بازگشت به پیشخوان
        </a>
      </div>
    )
  }

  /* صفحهٔ موفقیت فاز ۱ — زمان‌بندی ثبت شد؛ چک‌لیست مالِ بعد از بازدید مزرعه است */
  if (result?.kind === 'scheduled') {
    const iso = form.scheduledAtUtc ?? state.request?.nextVisitAtUtc
    return (
      <div className="mt-10 rounded-[24px] bg-white p-6 text-center shadow-soft ring-1 ring-black/[0.04]">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-100 text-brand-700 ring-1 ring-brand-200/60">
          <CalendarCheck className="size-9" />
        </span>
        <h1 className="mt-4 text-lg font-black">زمان‌بندی بازدید ثبت شد</h1>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          زمان بازدید پروندهٔ <span className="font-mono font-bold" dir="ltr">{state.request.trackingCode}</span> ثبت شد و پیام توضیح برای کشاورز و ایجنت کشاورز ارسال می‌شود.
        </p>

        {iso && (
          <p className="mt-3 rounded-2xl bg-brand-50 px-4 py-3 text-xs font-bold text-brand-700">زمان بازدید: {faVisitSlot(iso)}</p>
        )}

        {/* کارت پیام — توضیح مختصری که برای کشاورز و ایجنت کشاورز می‌رود؛ آن‌ها تأیید یا درخواست تغییر می‌دهند */}
        <div className="mt-3 rounded-[20px] bg-white p-4 text-right shadow-soft ring-1 ring-black/[0.04]">
          <div className="flex items-center justify-start gap-2.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-brand-100 text-brand-700 ring-1 ring-brand-200/60">
              <MessageSquareText className="size-5" />
            </span>
            <div className="min-w-0 text-right">
              <h2 className="text-sm font-black">پیام برای کشاورز و ایجنت کشاورز</h2>
              <p className="mt-0.5 text-[11px] text-muted">هر دو می‌توانند زمان را تأیید کنند یا درخواست تغییر زمان بدهند</p>
            </div>
          </div>
          <p className="mt-3 rounded-2xl bg-brand-50/70 p-3.5 text-[12px] font-medium leading-relaxed text-ink ring-1 ring-brand-200/50">
            {effectiveFarmerNotice(form, state.request)}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {(result.approvals ?? [
              { role: 'farmer', roleTitle: 'کشاورز', status: 'pending', statusTitle: 'در انتظار تأیید' },
              { role: 'agent', roleTitle: 'ایجنت کشاورز', status: 'pending', statusTitle: 'در انتظار تأیید' },
            ]).map((a) => (
              <span
                key={a.role}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold ${
                  a.status === 'approved'
                    ? 'bg-brand-100 text-brand-800 ring-1 ring-brand-200/60'
                    : a.status === 'change_requested'
                      ? 'bg-gold-100 text-gold-700 ring-1 ring-gold-300/50'
                      : 'bg-surface text-muted ring-1 ring-black/[0.04]'
                }`}
              >
                {a.roleTitle}: {a.statusTitle ?? 'در انتظار تأیید'}
              </span>
            ))}
          </div>
          <p className="mt-2.5 text-[11px] leading-relaxed text-muted">
            پاسخ کشاورز یا ایجنت (تأیید یا درخواست تغییر زمان) در اعلان‌ها و همین پرونده نمایش داده می‌شود.
          </p>
        </div>

        <p className="mt-3 rounded-2xl bg-gradient-to-l from-gold-100 to-gold-50 px-4 py-3 text-[11px] font-bold leading-relaxed text-gold-700 ring-1 ring-gold-300/50">
          گام بعدی: «گزارش چک‌لیست بازدید» باید پس از بازدید حضوری از مزرعه تکمیل و ثبت نهایی شود.
        </p>

        {/* وقتی بک‌اند هنوز endpoint ثبت بازدید را ندارد (۴۰۴) — ثبت فقط محلی است */}
        {result.backendReady === false && !isDemoMode() && (
          <p className="mt-2 rounded-2xl bg-surface px-4 py-3 text-[11px] font-bold leading-relaxed text-muted">
            توجه: endpoint ثبت بازدید هنوز روی بک‌اند آماده نیست و این ثبت فقط در مرورگر ذخیره شد.
          </p>
        )}

        <div className="mt-5 grid gap-2">
          <Button variant="primary" full size="lg" icon={ClipboardList} onClick={() => (window.location.hash = '#/dashboard')}>
            بازگشت به پیشخوان
          </Button>
          <Button variant="secondary" full onClick={() => { setResult(null); setStep(3) }}>
            تکمیل گزارش بازدید میدانی
          </Button>
          <p className="text-[11px] leading-relaxed text-muted">دکمهٔ دوم فقط وقتی که در مزرعه هستید یا بازدید انجام شده است.</p>
        </div>
      </div>
    )
  }

  /* صفحهٔ موفقیت فاز ۲ — گزارش بازدید میدانی ثبت نهایی شد */
  if (result?.kind === 'report') {
    const stageTitle = GROWTH_STAGES.find((s) => s.code === form.growthStage)?.title
    return (
      <div className="mt-10 rounded-[24px] bg-white p-6 text-center shadow-soft ring-1 ring-black/[0.04]">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-100 text-brand-700 ring-1 ring-brand-200/60">
          <CheckCircle2 className="size-9" />
        </span>
        <h1 className="mt-4 text-lg font-black">بازدید با موفقیت ثبت شد</h1>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          گزارش بازدید پرونده <span className="font-mono font-bold" dir="ltr">{state.request.trackingCode}</span> ثبت شد
          {stageTitle ? `؛ مرحله رشد «${stageTitle}»` : ''}.
        </p>

        {(form.scheduledAtUtc || state.request?.nextVisitAtUtc) && (
          <p className="mt-3 rounded-2xl bg-brand-50 px-4 py-3 text-xs font-bold text-brand-700">
            زمان بازدید: {faVisitSlot(form.scheduledAtUtc ?? state.request?.nextVisitAtUtc)}
          </p>
        )}

        {/* وقتی بک‌اند هنوز endpoint ثبت بازدید را ندارد (۴۰۴) — ثبت فقط محلی است */}
        {result.backendReady === false && !isDemoMode() && (
          <p className="mt-3 rounded-2xl bg-gradient-to-l from-gold-100 to-gold-50 px-4 py-3 text-[11px] font-bold leading-relaxed text-gold-700 ring-1 ring-gold-300/50">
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
            <span className="rounded-full bg-brand-100 px-3 py-1 font-mono text-[10px] font-bold text-brand-700 ring-1 ring-brand-200/60" dir="ltr">
              {state.request.trackingCode}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">{head.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={goBack}
          aria-label="بازگشت"
          className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-white text-ink ring-1 ring-black/[0.06] shadow-soft transition active:scale-95"
        >
          <ArrowRight className="size-5" />
        </button>
      </div>

      <Stepper title={`مرحله ${STEPS[step]}`} steps={STEPS} activeIndex={step} className="mt-4" />

      {/* رضایت خاطرِ ذخیره‌سازی — پاسخ به «اگر اینترنت قطع شود کارم کجاست؟» */}
      <p className="mt-2.5 flex items-center gap-1.5 text-[11px] font-bold text-muted">
        <Save className="size-3.5 text-brand-600" />
        ذخیرهٔ خودکار فعال است{lastSavedAt ? ` — آخرین ذخیره: ${faTime(lastSavedAt)}` : ''}
      </p>

      {/* بنر آفلاین — تا کاربر مطمئن باشد با قطع اینترنت چیزی از دست نمی‌رود */}
      {!online && (
        <div className="mt-3 flex items-start gap-2.5 rounded-[18px] bg-gradient-to-l from-gold-100 to-gold-50 p-3.5 text-gold-700 ring-1 ring-gold-300/50">
          <WifiOff className="mt-0.5 size-4 shrink-0" />
          <p className="text-[11px] font-bold leading-relaxed">
            اتصال اینترنت قطع شده است. تغییرات به‌صورت خودکار روی همین دستگاه ذخیره می‌شوند؛ پس از وصل‌شدن می‌توانید ثبت را ادامه دهید.
          </p>
        </div>
      )}

      {/* بنر بازیابی پیش‌نویس — فقط بعد از ورود دوباره به یک فرم ناتمام */}
      {restored && !resumeDismissed && (
        <div className="mt-3 flex items-start justify-between gap-2 rounded-[18px] border border-brand-200 bg-brand-50 p-3.5">
          <div className="flex items-start gap-2.5">
            <History className="mt-0.5 size-4 shrink-0 text-brand-700" />
            <p className="text-[11px] font-bold leading-relaxed text-brand-800">
              گزارش ناتمام این بازدید بازیابی شد
              {lastSavedAt && <> — آخرین ذخیره: <span className="font-normal">{relativeTime(lastSavedAt)}</span></>}
              <span className="block font-normal text-brand-700">از همین‌جا ادامه دهید؛ هر تغییری بلافاصله روی دستگاه ذخیره می‌شود.</span>
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={restart}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold text-brand-700 transition hover:bg-brand-100"
            >
              <RotateCcw className="size-3" />
              شروع از نو
            </button>
            <button
              type="button"
              onClick={() => setResumeDismissed(true)}
              aria-label="بستن"
              className="grid size-6 place-items-center rounded-lg text-brand-700 transition hover:bg-brand-100"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="mt-4">
        {step === 0 && <StatusStep form={form} setForm={setForm} request={state.request} onNext={() => setStep(1)} />}
        {step === 1 && <ScheduleStep form={form} setForm={setForm} request={state.request} onNext={finishSchedule} />}
        {step === 2 && (
          <ReviewStep
            form={form}
            setForm={setForm}
            request={state.request}
            onBack={() => setStep(1)}
            onConfirm={submitSchedule}
            submitting={submitting}
            submitError={submitError}
          />
        )}
        {step === 3 && (
          <ChecklistStep
            form={form}
            setForm={setForm}
            request={state.request}
            id={id}
            submitting={submitting}
            submitError={submitError}
            onSubmit={submitReport}
          />
        )}
      </div>
    </>
  )
}
