/*
  قطعه‌های مشترک فرم‌های «ثبت بازدید» — همه از طرح فیگما:
  کارت بخش با آیکون، ردیف رادیو، ردیف چک‌باکس، سلکت وضعیت و ردیف اطلاعات.
*/
import { Check } from 'lucide-react'

/* کارت بخش — آیکون سبز سمت راست + عنوان + زیرعنوان (مثل کارت‌های «بررسی اطلاعات» فیگما) */
export function SectionCard({ icon: Icon, iconTone = 'bg-brand-100 text-brand-700 ring-1 ring-brand-200/60', title, subtitle, children, className = '' }) {
  return (
    <section className={`rounded-[22px] bg-white p-4 shadow-soft ring-1 ring-black/[0.04] ${className}`}>
      <div className="flex items-center justify-start gap-2.5">
        <span className={`grid size-10 shrink-0 place-items-center rounded-[14px] ${iconTone}`}>
          {Icon && <Icon className="size-5" />}
        </span>
        <div className="min-w-0 text-right">
          <h2 className="text-sm font-black">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[11px] text-muted">{subtitle}</p>}
        </div>
      </div>
      {children && <div className="mt-2">{children}</div>}
    </section>
  )
}

/* بنر هشدار طلایی بالای فرم‌ها */
export function WarnBanner({ icon: Icon = null, children, className = '' }) {
  return (
    <div className={`flex items-start justify-start gap-2.5 rounded-[18px] bg-gradient-to-l from-gold-100 to-gold-50 p-3.5 text-gold-700 ring-1 ring-gold-300/50 ${className}`}>
      {Icon && <Icon className="mt-0.5 size-4 shrink-0" />}
      <p className="text-[11px] font-bold leading-relaxed">{children}</p>
    </div>
  )
}

/* ردیف رادیو — دایره سبز سمت راست، متن چسبیده به آن؛ جداکننده بین ردیف‌ها */
export function RadioRow({ label, checked, onSelect, last = false }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex w-full items-center justify-start gap-3 py-3.5 text-right transition ${last ? '' : 'border-b border-line/80'}`}
    >
      <span
        aria-hidden
        className={`grid size-5 shrink-0 place-items-center rounded-full border-2 transition ${
          checked ? 'border-brand-700 bg-brand-700 shadow-[0_4px_10px_-4px_rgba(25,98,63,0.6)]' : 'border-line bg-white'
        }`}
      >
        {checked && <span className="size-2 rounded-full bg-white" />}
      </span>
      <span className={`text-sm transition ${checked ? 'font-bold text-brand-800' : 'text-ink'}`}>{label}</span>
    </button>
  )
}

/* ردیف چک‌باکس — مربع سبز سمت راست (مثل «موارد مورد نیاز در بازدید» فیگما) */
export function CheckRow({ label, checked, onToggle, last = false }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`flex w-full items-center justify-start gap-3 py-3 text-right transition ${last ? '' : 'border-b border-line/80'}`}
    >
      <span
        aria-hidden
        className={`grid size-5.5 shrink-0 place-items-center rounded-md border transition ${
          checked
            ? 'border-brand-700 bg-brand-700 text-white shadow-[0_4px_10px_-4px_rgba(25,98,63,0.6)]'
            : 'border-line bg-white'
        }`}
      >
        {checked && <Check className="size-3.5" strokeWidth={3} />}
      </span>
      <span className={`text-sm transition ${checked ? 'font-bold text-ink' : 'text-muted'}`}>{label}</span>
    </button>
  )
}

/* سلکت وضعیت — «مناسب / متوسط / نامناسب» در چک‌لیست فیگما */
export function ConditionSelect({ value, onChange, disabled = false }) {
  return (
    <select
      value={value ?? ''}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value || null)}
      className={`ms-auto shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold outline-none transition ${
        disabled
          ? 'bg-surface text-muted ring-1 ring-black/[0.04]'
          : 'bg-white text-ink ring-1 ring-black/[0.08] focus:ring-2 focus:ring-brand-300/60'
      }`}
    >
      <option value="">—</option>
      {[
        { code: 'good', title: 'مناسب' },
        { code: 'medium', title: 'متوسط' },
        { code: 'bad', title: 'نامناسب' },
      ].map((c) => (
        <option key={c.code} value={c.code}>{c.title}</option>
      ))}
    </select>
  )
}

/* ردیف اطلاعات — برچسب خاکستری راست، مقدار بولد چپ (کارت بررسی اطلاعات فیگما) */
export function FieldRow({ label, children, last = false }) {
  return (
    <div className={`flex items-center justify-between gap-3 py-3 ${last ? '' : 'border-b border-line/80'}`}>
      <span className="shrink-0 text-xs text-muted">{label}</span>
      <span className="min-w-0 text-left text-sm font-bold leading-relaxed">{children}</span>
    </div>
  )
}

/* برچسب فیلد فرم — مثل «تاریخ بازدید» بالای چیپ‌ها */
export function FieldLabel({ children, className = '' }) {
  return <p className={`text-xs font-bold text-ink ${className}`}>{children}</p>
}

/* چیپ انتخابی تاریخ/ساعت */
export function OptionChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
        active
          ? 'bg-gradient-to-b from-brand-600 to-brand-700 text-white shadow-[0_8px_18px_-8px_rgba(25,98,63,0.6)]'
          : 'bg-white text-ink ring-1 ring-black/[0.07] hover:ring-black/[0.12]'
      }`}
    >
      {children}
    </button>
  )
}
