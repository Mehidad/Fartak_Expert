/*
  فرم ۴ «چک‌لیست بازدید» — از فریم Checklist Bazdid فیگما:
  کارت ارزیابی وضعیت مزرعه (چک‌باکس سبز + سلکت «مناسب/متوسط/نامناسب»)
  + کارت بارگذاری تصاویر بازدید (بندانگشتی + کاشی «افزودن تصویر»)
  + کارت یادداشت‌های کارشناس + دکمه «ثبت نهایی و بازگشت به پیشخوان».
*/
import { Camera, ClipboardCheck, ImagePlus, Trash2 } from 'lucide-react'
import { Button } from '../../components/ui'
import { CHECKLIST_ITEMS } from './constants'
import { SectionCard, ConditionSelect } from './shared.jsx'

const MAX_PHOTOS = 6

const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

export default function ChecklistStep({ form, setForm, submitting, submitError, onSubmit }) {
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
      const dataUrl = await readAsDataUrl(file)
      added.push({ id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, fileName: file.name, contentType: file.type || 'image/jpeg', dataUrl })
    }
    if (added.length > 0) setForm((f) => ({ ...f, photos: [...f.photos, ...added] }))
  }

  const removePhoto = (id) => setForm((f) => ({ ...f, photos: f.photos.filter((p) => p.id !== id) }))

  const allChecked = form.checklist.every((item) => item.checked)

  return (
    <div className="space-y-3">
      <SectionCard icon={ClipboardCheck} title="ارزیابی وضعیت مزرعه" subtitle="هر مورد را بررسی و وضعیت آن را مشخص کنید">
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

      <SectionCard icon={Camera} title="بارگذاری تصاویر بازدید" subtitle={`حداکثر ${MAX_PHOTOS.toLocaleString('fa-IR')} عکس از مزرعه و بوته‌ها`}>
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
