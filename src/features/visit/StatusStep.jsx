/*
  فرم ۱ «ثبت وضعیت» — دقیقاً از فریم Sabt Vaziat فیگما:
  بنر هشدار طلایی + کارت مرحله رشد (رادیو) + یادداشت + نیازهای اعلام‌شده کشاورز (دیتای واقعی).
  دکمه «ثبت وضعیت و ادامه» ذخیره در state ویزارد و می‌رود فرم ۲.
  فاز ۱ جریان: ثبت وضعیت → زمان‌بندی؛ چک‌لیست گزارش میدانی مالِ بعد از بازدید مزرعه است.
*/
import { ClipboardList, MessageSquareText, Sparkles } from 'lucide-react'
import { Button, Badge } from '../../components/ui'
import { GROWTH_STAGES } from './constants'
import { SectionCard, WarnBanner, RadioRow } from './shared.jsx'

export default function StatusStep({ form, setForm, request, onNext }) {
  const canContinue = form.growthStage !== null

  return (
    <div className="space-y-3">
      <WarnBanner icon={Sparkles}>
        پس از ثبت وضعیت مزرعه، زمان‌بندی بازدید را ثبت کنید؛ گزارش چک‌لیست میدانی پس از بازدید حضوری از مزرعه تکمیل می‌شود.
      </WarnBanner>

      <SectionCard icon={ClipboardList} title="مرحله رشد فعلی گندم" subtitle="مطابق مشاهده میدانی خود انتخاب کنید">
        <div>
          {GROWTH_STAGES.map((stage, i) => (
            <RadioRow
              key={stage.code}
              label={stage.title}
              checked={form.growthStage === stage.code}
              onSelect={() => setForm((f) => ({ ...f, growthStage: stage.code }))}
              last={i === GROWTH_STAGES.length - 1}
            />
          ))}
        </div>
      </SectionCard>

      <SectionCard icon={MessageSquareText} title="یادداشت وضعیت مزرعه" subtitle="اختیاری — برای توضیح اقدامات و مشکلات">
        <textarea
          rows={4}
          value={form.statusNotes}
          onChange={(e) => setForm((f) => ({ ...f, statusNotes: e.target.value }))}
          placeholder="شرح وضعیت فعلی مزرعه، اقدامات انجام‌شده و مشکلات موجود را بنویسید…"
          className="w-full resize-none rounded-2xl border border-line bg-white p-3.5 text-sm leading-relaxed outline-none transition placeholder:text-muted focus:border-brand-400"
        />
      </SectionCard>

      {/* نیازهای اعلام‌شده کشاورز — دیتای واقعی پرونده، نه داده ثابت */}
      <SectionCard icon={Sparkles} iconTone="bg-gold-100 text-gold-600" title="نیازهای اعلام‌شده کشاورز" subtitle="در درخواست اولیه ثبت شده است">
        {request?.needTitles?.length > 0 ? (
          <div className="flex flex-wrap gap-2 pt-1">
            {request.needTitles.map((n) => (
              <Badge key={n} tone="gray">{n}</Badge>
            ))}
          </div>
        ) : (
          <p className="py-2 text-xs text-muted">نیازی ثبت نشده است.</p>
        )}
      </SectionCard>

      <Button variant="primary" full size="lg" className="mt-4" disabled={!canContinue} onClick={onNext}>
        ثبت وضعیت و ادامه
      </Button>
    </div>
  )
}
