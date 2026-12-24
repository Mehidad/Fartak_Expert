/*
  Button — دکمه با چهار واریانت (primary/secondary/soft/danger) و سه اندازه.
  نکته مهم Tailwind: کلاس‌ها را نباید با رشتهٔ داینامیک ساخت (مثل bg-${color}).
  چون Tailwind متن فایل‌ها را اسکن می‌کند و کلاسی که به‌صورت متن کامل نوشته نشده باشد
  تولید نمی‌شود. راه‌حل درست: آبجکت با کلاس‌های کامل و کامل.
*/
const VARIANTS = {
  primary: 'bg-brand-700 text-white shadow-sm',
  secondary: 'bg-white text-ink border border-black/10',
  soft: 'bg-brand-100 text-brand-700',
  danger: 'bg-white text-red-600 border border-red-200',
}

const SIZES = {
  sm: 'rounded-xl px-3 py-1.5 text-xs',
  md: 'rounded-2xl px-4 py-2.5 text-sm',
  lg: 'rounded-2xl px-4 py-3.5 text-sm',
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
      className={`inline-flex items-center justify-center gap-1.5 font-bold transition active:scale-[0.98] disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${full ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {Icon && <Icon className="size-4" />}
      {children}
    </button>
  )
}
