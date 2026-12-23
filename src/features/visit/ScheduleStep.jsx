/*
  فرم ۲ «زمان بازدید» — از فریم Zaman Bazdid فیگما:
  کارت تماس کشاورز + نوع بازدید (حضوری/تلفنی) + چیپ تاریخ (۷ روز پیش‌رو) + چیپ ساعت
  + کارت «موارد مورد نیاز در بازدید» + بنر + دکمه «ثبت بازدید کارشناس».
  دکمه بک بالای صفحه در Container ویزارد مدیریت می‌شود (طبق نظر طراح).
*/
import { CalendarClock, ClipboardList, Phone, UserRound } from 'lucide-react'
import { Button } from '../../components/ui'
import { faMobile } from '../../utils/format'
import { VISIT_HOURS, VISIT_KINDS, VISIT_NEEDS, tehranDay } from './constants'
import { SectionCard, WarnBanner, CheckRow, FieldLabel, OptionChip } from './shared.jsx'

/* هفت روز پیش‌رو — یک‌بار برای کل رندر ساخته می‌شود */
const DAYS = Array.from({ length: 7 }, (_, i) => tehranDay(i))

export default function ScheduleStep({ form, setForm, request, onNext }) {
  const canContinue = form.scheduledDay !== null && form.scheduledHour !== null
  const selectedDay = form.scheduledDay !== null ? DAYS[form.scheduledDay] : null

  const toggleNeed = (key) =>
    setForm((f) => ({
      ...f,
      visitNeeds: f.visitNeeds.includes(key) ? f.visitNeeds.filter((k) => k !== key) : [...f.visitNeeds, key],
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

      <SectionCard icon={ClipboardList} title="موارد مورد نیاز در بازدید" subtitle="چک‌لیست آماده‌سازی کارشناس">
        <div>
          {VISIT_NEEDS.map((need, i) => (
            <CheckRow
              key={need.key}
              label={need.title}
              checked={form.visitNeeds.includes(need.key)}
              onToggle={() => toggleNeed(need.key)}
              last={i === VISIT_NEEDS.length - 1}
            />
          ))}
        </div>
      </SectionCard>

      <WarnBanner icon={CalendarClock}>
        پس از ثبت زمان، کشاورز از برنامه بازدید مطلع می‌شود؛ لطفاً پیش از انتخاب، هماهنگی تلفنی را انجام دهید.
      </WarnBanner>

      <Button variant="primary" full size="lg" className="mt-4" disabled={!canContinue} onClick={onNext}>
        ثبت بازدید کارشناس و ادامه
      </Button>
    </div>
  )
}
