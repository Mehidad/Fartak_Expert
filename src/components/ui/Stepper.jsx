/*
  Stepper — نوار مراحل بالای صفحه.
  ساختار از راست به چپ:
  [نوار سبز + چیپ عنوان مرحله فعلی] | جداکننده | [چیپ مراحل] ... [لینک انتهایی اختیاری]

  نمونه استفاده:
    <Stepper
      title="مرحله درخواست نهادها"
      steps={['مرحله ۱', 'مرحله ۲', 'مرحله ۳', 'مرحله ۴']}
      activeIndex={2}
      onSelect={(i) => go(i)}
      trailing={{ label: 'نمایش مرحله کشاورز', href: '#/files' }}
    />

  - title: عنوان مرحله فعلی (چیپ سفید کنار نوار سبز)
  - steps: برچسب مراحل؛ اگر onSelect بدهی چیپ‌ها دکمه می‌شوند
  - activeIndex: شماره مرحله فعال (رنگ سبز می‌گیرد)؛ -1 یعنی هیچ‌کدام
  - trailing: لینک/متن انتهای نوار (سمت چپ)؛ بدون href فقط متن خاکستری است
  - روی موبایل نوار افقی اسکرول می‌شود و اسکرول‌بار پنهان است
*/
export default function Stepper({
  title,
  steps = [],
  activeIndex = -1,
  onSelect,
  trailing,
  className = '',
}) {
  return (
    <div
      className={`no-scrollbar flex items-center gap-2 overflow-x-auto rounded-2xl bg-white px-3 py-2.5 shadow-soft ring-1 ring-black/[0.04] ${className}`}
    >
      {/* نوار سبز عمودی — علامتِ شروع مراحل */}
      <span className="h-9 w-1.5 shrink-0 rounded-full bg-gradient-to-b from-brand-600 to-brand-800" aria-hidden />

      {/* عنوان مرحله فعلی */}
      <span className="shrink-0 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-black text-ink">
        {title}
      </span>

      {/* جداکننده */}
      <span className="h-7 w-px shrink-0 bg-line" aria-hidden />

      {/* چیپ مراحل */}
      {steps.map((step, i) => {
        const active = i === activeIndex
        const base = `shrink-0 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm transition ${
          active
            ? 'bg-brand-100 font-bold text-brand-800 ring-1 ring-brand-200/70'
            : 'bg-surface text-muted'
        }`
        if (onSelect) {
          return (
            <button key={step} type="button" onClick={() => onSelect(i)} className={base}>
              {step}
            </button>
          )
        }
        return (
          <span key={step} className={base}>
            {step}
          </span>
        )
      })}

      {/* لینک انتهایی — با ms-auto همیشه تا انتهای نوار (چپ در RTL) می‌رود */}
      {trailing &&
        (trailing.href ? (
          <a href={trailing.href} className="ms-auto shrink-0 whitespace-nowrap rounded-lg px-2 py-1 text-xs font-bold text-brand-700 transition hover:bg-brand-50">
            {trailing.label}
          </a>
        ) : (
          <span className="ms-auto shrink-0 whitespace-nowrap text-xs text-muted">{trailing.label}</span>
        ))}
    </div>
  )
}
