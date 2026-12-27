/*
  فرم ۲ «زمان بازدید» — از فریم Zaman Bazdid فیگما:
  کارت تماس کشاورز (دیتای واقعی) + نوع بازدید (حضوری/تلفنی) + چیپ تاریخ (۷ روز پیش‌رو)
  + چیپ ساعت + کارت «موارد بررسی در بازدید» (lookup مشترک `visit-review-items` بک‌اند؛
  تا آماده‌شدن، پیش‌فرض فیگما) + کارت پیام کشاورز/ایجنت + بنر + دکمه «ثبت زمان‌بندی و ادامه».
  دکمه بک بالای صفحه در Container ویزارد مدیریت می‌شود (طبق نظر طراح).
*/
import { CalendarClock, ClipboardList, MessageSquareText, Phone, UserRound } from 'lucide-react'
import { Button } from '../../components/ui'
import { faMobile } from '../../utils/format'
import { VISIT_HOURS, VISIT_KINDS, REVIEW_ITEMS, effectiveFarmerNotice, tehranDay, tehranSlotToUtcIso } from './constants'
import { SectionCard, WarnBanner, CheckRow, FieldLabel, OptionChip } from './shared.jsx'

/* هفت روز پیش‌رو — یک‌بار برای کل رندر ساخته می‌شود */
const DAYS = Array.from({ length: 7 }, (_, i) => tehranDay(i))

export default function ScheduleStep({ form, setForm, request, onNext, reviewItems = REVIEW_ITEMS }) {
  const canContinue = form.scheduledDay !== null && form.scheduledHour !== null
  const selectedDay = form.scheduledDay !== null ? DAYS[form.scheduledDay] : null
  /* ISO زندهٔ زمان انتخابی — پیام خودکار همیشه با همین زمان ساخته می‌شود */
  const liveIso =
    form.scheduledDay != null && form.scheduledHour != null
      ? tehranSlotToUtcIso(tehranDay(form.scheduledDay), form.scheduledHour)
      : form.scheduledAtUtc
  const noticePreview = effectiveFarmerNotice({ ...form, scheduledAtUtc: liveIso }, request)

  const toggleReviewItem = (key) =>
    setForm((f) => ({
      ...f,
      reviewItems: f.reviewItems.includes(key) ? f.reviewItems.filter((k) => k !== key) : [...f.reviewItems, key],
    }))

  return (
    <div className="space-y-3">
      {/* کارت تماس کشاورز — دیتای واقعی پرونده */}
      <SectionCard icon={UserRound} title="اطلاعات تماس کشاورز" subtitle="برای هماهنگی بازدید">
        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="min-w-0 text-right">
            <p className="text-sm font-black">{request?.farmerFullName ?? '—'}</p>
            <p className="mt-0.5 font-mono text-xs text-muted" dir="ltr">{faMobile(request?.farmerMobile)}</p>
          </div>
          {request?.farmerMobile && (
            <a
              href={`tel:${request.farmerMobile}`}
              aria-label="تماس با کشاورز"
              className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-700 text-white shadow-sm transition active:scale-95"
            >
              <Phone className="size-5" />
            </a>
          )}
        </div>
      </SectionCard>

      <SectionCard icon={CalendarClock} title="جزئیات بازدید" subtitle="تاریخ، ساعت و نوع بازدید را انتخاب کنید">
        {/* نوع بازدید */}
        <FieldLabel>نوع بازدید</FieldLabel>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {VISIT_KINDS.map((kind) => {
            const active = form.visitKind === kind.code
            return (
              <button
                key={kind.code}
                type="button"
                onClick={() => setForm((f) => ({ ...f, visitKind: kind.code }))}
                className={`flex items-center justify-start gap-2 rounded-2xl border px-3.5 py-3 text-xs font-bold transition ${
                  active ? 'border-brand-700 bg-brand-100 text-brand-800' : 'border-line bg-white text-muted'
                }`}
              >
                <span
                  aria-hidden
                  className={`grid size-4.5 shrink-0 place-items-center rounded-full border-2 ${active ? 'border-brand-700 bg-brand-700' : 'border-line'}`}
                >
                  {active && <span className="size-1.5 rounded-full bg-white" />}
                </span>
                {kind.title}
              </button>
            )
          })}
        </div>

        {/* تاریخ بازدید */}
        <FieldLabel className="mt-4">تاریخ بازدید</FieldLabel>
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {DAYS.map((day, i) => (
            <OptionChip
              key={day.label}
              active={form.scheduledDay === i}
              onClick={() => setForm((f) => ({ ...f, scheduledDay: i }))}
            >
              {day.label}
            </OptionChip>
          ))}
        </div>

        {/* ساعت بازدید */}
        <FieldLabel className="mt-4">ساعت بازدید</FieldLabel>
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {VISIT_HOURS.map((slot) => (
            <OptionChip
              key={slot.h}
              active={form.scheduledHour === slot.h}
              onClick={() => setForm((f) => ({ ...f, scheduledHour: slot.h }))}
            >
              {slot.label}
            </OptionChip>
          ))}
        </div>
        {selectedDay && form.scheduledHour !== null && (
          <p className="mt-3 rounded-xl bg-brand-50 px-3 py-2 text-[11px] font-bold text-brand-700">
            بازدید {selectedDay.label} — ساعت {VISIT_HOURS.find((s) => s.h === form.scheduledHour)?.label} ثبت خواهد شد.
          </p>
        )}
      </SectionCard>

      {/* کارت «موارد بررسی در بازدید» — گزینه‌ها از lookup مشترک بک‌اند (بدون تناقض) */}
      <SectionCard icon={ClipboardList} title="موارد بررسی در بازدید" subtitle="چک‌لیست آماده‌سازی کارشناس">
        <div>
          {reviewItems.map((item, i) => (
            <CheckRow
              key={item.key}
              label={item.title}
              checked={form.reviewItems.includes(item.key)}
              onToggle={() => toggleReviewItem(item.key)}
              last={i === reviewItems.length - 1}
            />
          ))}
        </div>
      </SectionCard>

      <SectionCard
        icon={MessageSquareText}
        title="پیام برای کشاورز و ایجنت کشاورز"
        subtitle="پس از ثبت، این توضیح برای کشاورز و ایجنت او ارسال می‌شود؛ آن‌ها زمان را تأیید یا درخواست تغییر می‌دهند"
      >
        <textarea
          rows={4}
          value={noticePreview}
          onChange={(e) => setForm((f) => ({ ...f, farmerNotice: e.target.value, farmerNoticeEdited: true }))}
          placeholder="توضیح مختصر برای کشاورز و ایجنت…"
          className="w-full resize-none rounded-2xl border border-line bg-white p-3.5 text-[13px] leading-relaxed outline-none transition placeholder:text-muted focus:border-brand-400"
        />
        {!form.farmerNoticeEdited && (
          <p className="mt-2 text-[11px] leading-relaxed text-muted">
            متن بالا به‌صورت خودکار از زمان انتخابی شما ساخته می‌شود؛ می‌توانید قبل از ثبت آن را ویرایش کنید.
          </p>
        )}
      </SectionCard>

      <WarnBanner icon={CalendarClock}>
        پس از ثبت زمان، پیام حاوی توضیح برای کشاورز و ایجنت کشاورز ارسال می‌شود تا زمان را بررسی کنند؛ تأییدشان یا درخواست تغییر زمان در اعلان‌ها نمایش داده می‌شود.
      </WarnBanner>

      <Button variant="primary" full size="lg" className="mt-4" disabled={!canContinue} onClick={onNext}>
        ثبت زمان‌بندی و ادامه
      </Button>
    </div>
  )
}
