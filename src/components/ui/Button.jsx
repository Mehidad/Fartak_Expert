/*
  Button — دکمه با چهار واریانت (primary/secondary/soft/danger) و سه اندازه.
  نکته مهم Tailwind: کلاس‌ها را نباید با رشتهٔ داینامیک ساخت (مثل bg-${color}).
  چون Tailwind متن فایل‌ها را اسکن می‌کند و کلاسی که به‌صورت متن کامل نوشته نشده باشد
  تولید نمی‌شود. راه‌حل درست: آبجکت با کلاس‌های کامل.
  دکمهٔ primary گرادیان سبز عمقی دارد + سایهٔ رنگی؛ لمسش «فشرده» حس می‌شود.
*/
const VARIANTS = {
  primary:
    'bg-gradient-to-b from-brand-600 to-brand-700 text-white shadow-[0_10px_24px_-10px_rgba(25,98,63,0.55)] hover:brightness-[1.05]',
  secondary: 'bg-white text-ink ring-1 ring-black/[0.08] shadow-soft hover:bg-surface/60',
  soft: 'bg-brand-100 text-brand-800 hover:bg-brand-200/60',
  danger: 'bg-white text-red-600 ring-1 ring-red-200 shadow-soft hover:bg-red-50',
}

const SIZES = {
  sm: 'rounded-xl px-3 py-1.5 text-xs',
  md: 'rounded-2xl px-4 py-2.5 text-sm',
  lg: 'rounded-2xl px-4 py-3.5 text-[15px]',
}

export default function Button({
  variant = 'primary', // مقدار پیش‌فرض prop: اگر ندهی، primary استفاده می‌شود
  size = 'md',
  icon,                // آیکون lucide، مثل icon={Calendar}
  full = false,        // تمام‌عرض شدن دکمه
  className = '',
  children,
  ...rest              // بقیه props (مثل onClick، disabled) مستقیم به تگ <button> می‌روند
}) {
  const Icon = icon
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-1.5 font-bold transition outline-none focus-visible:ring-2 focus-visible:ring-brand-400/60 active:scale-[0.98] disabled:opacity-45 disabled:shadow-none disabled:active:scale-100 ${VARIANTS[variant]} ${SIZES[size]} ${full ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {Icon && <Icon className="size-4" />}
      {children}
    </button>
  )
}
