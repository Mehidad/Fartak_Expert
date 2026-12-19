/*
  StatCard — کارت آماری داشبورد، مثل کارت‌های «گزارش بازدید ۱۲» در عکس ۱.
  اینجا ترکیب کامپوننت‌ها را می‌بینی: StatCard از داخل، از Card استفاده می‌کند.
*/
import Card from './Card.jsx'
import { fa } from '../../utils/format.js'

const CHIP_TONES = {
  green: 'bg-brand-100 text-brand-700',
  gold: 'bg-gold-100 text-gold-600',
}

/* عدد فارسی؛ اگر مقدار متن بود (مثل «A» برای گزارش ممیزی) همان را نشان بده */
const display = (v) => (typeof v === 'number' ? fa(v) : v)

export default function StatCard({ icon: Icon, tone = 'green', value = 0, label, hint, className = '' }) {
  return (
    <Card padding={false} className={`p-4 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-ink">{display(value)}</span>
            {/* به‌جای truncate که متن را با «...» می‌بُرد، می‌گذاریم دو خطی شود */}
            <span className="text-xs font-bold leading-snug">{label}</span>
          </div>
          {hint && <p className="mt-1 text-[11px] text-muted">{hint}</p>}
        </div>
        <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${CHIP_TONES[tone]}`}>
          <Icon className="size-5" />
        </span>
      </div>
    </Card>
  )
}
