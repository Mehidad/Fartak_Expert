/*
  فرم ۱ «ثبت وضعیت» — مطابق فریم Sabt Vaziat فیگما:
  کارت «وضعیت جدید پرونده» (رادیو — گزینه‌ها از lookup مشترک `request-status-options`
  بک‌اند می‌آید؛ تا آماده‌شدن، همان پیش‌فرض فیگما) + کارت «توضیحات تکمیلی»
  + کارت «ضمیمه‌های پیشنهادی» (چک‌باکس فیگما).
  هیچ آیتمی خارج از این فریم (مثل «مرحله رشد گندم») وجود ندارد — بدون تناقض با فرم کشاورز.
  دکمه «ثبت وضعیت و ادامه» ذخیره در state ویزارد و می‌رود فرم ۲.
*/
import { ClipboardList, MessageSquareText, Paperclip } from 'lucide-react'
import { Button } from '../../components/ui'
import { REQUEST_STATUS_OPTIONS, RECOMMENDED_ATTACHMENTS } from './constants'
import { SectionCard, WarnBanner, RadioRow, CheckRow } from './shared.jsx'

export default function StatusStep({ form, setForm, request, onNext, statusOptions = REQUEST_STATUS_OPTIONS }) {
  const canContinue = form.statusOption !== null

  const toggleAttachment = (key) =>
    setForm((f) => ({
      ...f,
      recommendedAttachments: f.recommendedAttachments.includes(key)
        ? f.recommendedAttachments.filter((k) => k !== key)
        : [...f.recommendedAttachments, key],
    }))

  return (
    <div className="space-y-3">
      <WarnBanner icon={ClipboardList}>
        پس از ثبت وضعیت پرونده، زمان‌بندی بازدید را در فرم بعدی ثبت کنید؛ گزارش میدانی پس از بازدید حضوری از مزرعه تکمیل می‌شود.
      </WarnBanner>

      {/* کارت «وضعیت جدید پرونده» — دقیقاً مطابق فیگما */}
      <SectionCard icon={ClipboardList} title="وضعیت جدید پرونده" subtitle="وضعیت بررسی این درخواست را انتخاب کنید">
        <div>
          {statusOptions.map((opt, i) => (
            <RadioRow
              key={opt.code}
              label={opt.title}
              checked={form.statusOption === opt.code}
              onSelect={() => setForm((f) => ({ ...f, statusOption: opt.code }))}
              last={i === statusOptions.length - 1}
            />
          ))}
        </div>
      </SectionCard>

      {/* کارت «توضیحات تکمیلی» — مطابق فیگما */}
      <SectionCard icon={MessageSquareText} title="توضیحات تکمیلی" subtitle="اختیاری — شرح وضعیت و ملاحظات بررسی">
        <textarea
          rows={4}
          value={form.statusNotes}
          onChange={(e) => setForm((f) => ({ ...f, statusNotes: e.target.value }))}
          placeholder="شرح وضعیت فعلی پرونده، اقدامات انجام‌شده و ملاحظات موردنیاز را وارد کنید…"
          className="w-full resize-none rounded-2xl border border-line bg-white p-3.5 text-sm leading-relaxed outline-none transition placeholder:text-muted focus:border-brand-400"
        />
      </SectionCard>

      {/* کارت «ضمیمه‌های پیشنهادی» — مطابق فیگما؛ همراه ثبت زمان برای کشاورز/ایجنت ارسال می‌شود */}
      <SectionCard icon={Paperclip} title="ضمیمه‌های پیشنهادی" subtitle="مدارک و اقداماتی که برای این بازدید توصیه می‌شود">
        <div>
          {RECOMMENDED_ATTACHMENTS.map((att, i) => (
            <CheckRow
              key={att.key}
              label={att.title}
              checked={form.recommendedAttachments.includes(att.key)}
              onToggle={() => toggleAttachment(att.key)}
              last={i === RECOMMENDED_ATTACHMENTS.length - 1}
            />
          ))}
        </div>
      </SectionCard>

      <Button variant="primary" full size="lg" className="mt-4" disabled={!canContinue} onClick={onNext}>
        ثبت وضعیت و ادامه
      </Button>
    </div>
  )
}
