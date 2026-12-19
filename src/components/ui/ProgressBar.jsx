/*
  ProgressBar — همان نوار گرادیان طلایی→سبزِ طرح طراح.
  مقدار value بین ۰ تا ۱۰۰؛ بیرون این بازه محدود (clamp) می‌شود.
  چون صفحه RTL است، پرشدن نوار از سمت راست شروع می‌شود.
*/
export default function ProgressBar({ value = 0, className = '' }) {
  const clamped = Math.min(100, Math.max(0, value))
  return (
    <div className={`w-full overflow-hidden rounded-full bg-brand-100 ${className}`}>
      <div
        className="h-2.5 rounded-full bg-gradient-to-l from-brand-700 to-gold-400 transition-all duration-500"
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}
