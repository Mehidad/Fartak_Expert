/*
  فرم ۴ «گزارش چک‌لیست بازدید میدانی» — فاز ۲ جریان؛ فقط پس از بازدید حضوری از مزرعه.
  کارت «زمان بازدید ثبت‌شده» (یادآوریِ اینکه این گزارشِ همان بازدید است) + نوار پیشرفت
  + چک‌لیست با سلکت «مناسب/متوسط/نامناسب» + بارگذاری تصاویر (فشرده‌سازی خودکار برای
  ذخیره‌سازی محلی و ارسال سبک‌تر) + یادداشت کارشناس + «ثبت نهایی و بازگشت به پیشخوان».
  ورود مستقیم از داشبورد پروندهٔ زمان‌بندی‌شده: #/visit/{id}?step=4
*/
import { CalendarClock, Camera, ClipboardCheck, ImagePlus, Trash2 } from 'lucide-react'
import { Button } from '../../components/ui'
import { fa, faNum } from '../../utils/format'
import { CHECKLIST_ITEMS, faVisitSlot } from './constants'
import { SectionCard, ConditionSelect } from './shared.jsx'

const MAX_PHOTOS = 6

const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

/*
  فشرده‌سازی عکس قبل از افزودن — دو فایده:
  ۱) پیش‌نویس localStorage سبک‌تر می‌شود (سهمیه حافظه پر نمی‌کند)
  ۲) payload ارسالی به بک‌اند کوچک‌تر است و روی اینترنت ضعیف هم رد می‌شود
*/
const compressImage = (file, maxDim = 1280, quality = 0.72) =>
  new Promise((resolve) => {
    readAsDataUrl(file)
      .then((dataUrl) => {
        const img = new Image()
        img.onerror = () => resolve({ dataUrl, contentType: file.type || 'image/jpeg' })
        img.onload = () => {
          try {
            const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
            const w = Math.max(1, Math.round(img.width * scale))
            const h = Math.max(1, Math.round(img.height * scale))
            const canvas = document.createElement('canvas')
            canvas.width = w
            canvas.height = h
            canvas.getContext('2d').drawImage(img, 0, 0, w, h)
            resolve({ dataUrl: canvas.toDataURL('image/jpeg', quality), contentType: 'image/jpeg' })
          } catch {
            resolve({ dataUrl, contentType: file.type || 'image/jpeg' })
          }
        }
        img.src = dataUrl
      })
      .catch(() => resolve(null))
  })

export default function ChecklistStep({ form, setForm, request, id, submitting, submitError, onSubmit }) {
  /* آیتم‌های چک‌لیست: { key, checked, condition } */
  const toggleItem = (key) =>
    setForm((f) => ({
      ...f,
      checklist: f.checklist.map((item) => (item.key === key ? { ...item, checked: !item.checked } : item)),
    }))

  const setCondition = (key, condition) =>
    setForm((f) => ({
      ...f,
      checklist: f.checklist.map((item) => (item.key === key ? { ...item, condition } : item)),
    }))

  const onFiles = async (event) => {
    const files = [...event.target.files ?? []]
    event.target.value = ''
    const free = MAX_PHOTOS - form.photos.length
    const picked = files.slice(0, Math.max(0, free))
    const added = []
    for (const file of picked) {
      const compressed = await compressImage(file)
      if (compressed) {
        added.push({
          id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
          fileName: file.name,
          contentType: compressed.contentType,
          dataUrl: compressed.dataUrl,
        })
      }
    }
    if (added.length > 0) setForm((f) => ({ ...f, photos: [...f.photos, ...added] }))
  }

  const removePhoto = (id) => setForm((f) => ({ ...f, photos: f.photos.filter((p) => p.id !== id) }))

  const done = form.checklist.filter((item) => item.checked).length
  const total = CHECKLIST_ITEMS.length
  const allChecked = done === total
  const scheduledIso = form.scheduledAtUtc ?? request?.nextVisitAtUtc ?? null

  return (
    <div className="space-y-3">
      {/* زمان بازدید ثبت‌شده — لنگرِ «این گزارش مربوط به کدام بازدید است» */}
      <SectionCard icon={CalendarClock} title="زمان بازدید ثبت‌شده" subtitle="این گزارش مربوط به بازدید زمان‌بندی‌شدهٔ زیر است">
        {scheduledIso ? (
          <p className="rounded-xl bg-brand-50 px-3 py-2.5 text-xs font-bold text-brand-700">{faVisitSlot(scheduledIso)}</p>
        ) : (
          <p className="flex flex-wrap items-center justify-between gap-2 py-1 text-xs text-muted">
            <span>زمان بازدید هنوز ثبت نشده است.</span>
            <a href={`#/visit/${id}?step=2`} className="font-bold text-brand-700 underline underline-offset-4">
              ثبت زمان بازدید
            </a>
          </p>
        )}
      </SectionCard>

      <SectionCard icon={ClipboardCheck} title="ارزیابی وضعیت مزرعه" subtitle="هر مورد را بررسی و وضعیت آن را مشخص کنید">
        {/* نوار پیشرفت بررسی */}
        <div className="mb-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted">پیشرفت بررسی</span>
            <span className="font-bold text-brand-700">{fa(done)} از {fa(total)} مورد</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface">
            <div
              className="h-full rounded-full bg-brand-600 transition-all"
              style={{ width: `${total ? Math.round((done / total) * 100) : 0}%` }}
            />
          </div>
        </div>

        <div>
          {CHECKLIST_ITEMS.map((item, i) => {
            const state = form.checklist.find((c) => c.key === item.key)
            return (
              <div
                key={item.key}
                className={`flex items-center justify-start gap-3 py-3 ${i === CHECKLIST_ITEMS.length - 1 ? '' : 'border-b border-line'}`}
              >
                <button
                  type="button"
                  onClick={() => toggleItem(item.key)}
                  aria-pressed={state?.checked}
                  aria-label={item.title}
                  className={`grid size-5.5 shrink-0 place-items-center rounded-md border transition ${
                    state?.checked ? 'border-brand-700 bg-brand-700 text-white' : 'border-line bg-white'
                  }`}
                >
                  {state?.checked && (
                    <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  )}
                </button>
                <span className={`min-w-0 text-sm ${state?.checked ? 'font-bold text-ink' : 'text-muted'}`}>{item.title}</span>
                <ConditionSelect
                  value={state?.condition}
                  disabled={!state?.checked}
                  onChange={(v) => setCondition(item.key, v)}
                />
              </div>
            )
          })}
        </div>
        {!allChecked && (
          <p className="mt-2 text-[11px] text-muted">برای ثبت نهایی، همه موارد چک‌لیست باید بررسی شوند.</p>
        )}
      </SectionCard>

      <SectionCard icon={Camera} title="بارگذاری تصاویر بازدید" subtitle={`حداکثر ${faNum(MAX_PHOTOS)} عکس از مزرعه و بوته‌ها`}>
        <div className="grid grid-cols-3 gap-2 pt-1">
          {form.photos.map((photo) => (
            <div key={photo.id} className="group relative overflow-hidden rounded-2xl border border-line">
              <img src={photo.dataUrl} alt={photo.fileName} className="aspect-square w-full object-cover" />
              <button
                type="button"
                onClick={() => removePhoto(photo.id)}
                aria-label="حذف تصویر"
                className="absolute left-1 top-1 grid size-6 place-items-center rounded-full bg-black/60 text-white"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}
          {form.photos.length < MAX_PHOTOS && (
            <label className="grid aspect-square cursor-pointer place-items-center rounded-2xl border border-dashed border-brand-300 bg-brand-50 text-brand-700 transition hover:bg-brand-100">
              <span className="grid place-items-center gap-1 text-[10px] font-bold">
                <ImagePlus className="size-6" />
                افزودن تصویر
              </span>
              <input type="file" accept="image/*" multiple className="hidden" onChange={onFiles} />
            </label>
          )}
        </div>
      </SectionCard>

      <SectionCard icon={Camera} iconTone="bg-gold-100 text-gold-600" title="یادداشت‌های کارشناس" subtitle="نکات نهایی بازدید">
        <textarea
          rows={4}
          value={form.checklistNotes}
          onChange={(e) => setForm((f) => ({ ...f, checklistNotes: e.target.value }))}
          placeholder="در بازدید از مزرعه چه دیدید؟ توصیه زراعی خود را برای کشاورز بنویسید…"
          className="w-full resize-none rounded-2xl border border-line bg-white p-3.5 text-sm leading-relaxed outline-none transition placeholder:text-muted focus:border-brand-400"
        />
      </SectionCard>

      {submitError && (
        <p className="rounded-2xl bg-red-50 px-3.5 py-3 text-xs font-bold leading-relaxed text-red-600">{submitError}</p>
      )}

      <Button variant="primary" full size="lg" className="mt-4" disabled={!allChecked || submitting} onClick={onSubmit}>
        {submitting ? 'در حال ثبت…' : 'ثبت نهایی و بازگشت به پیشخوان'}
      </Button>
    </div>
  )
}
