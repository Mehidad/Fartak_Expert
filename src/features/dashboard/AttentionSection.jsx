/*
  بخش «هشدارهای مزارع» — فعلاً با دیتای demo (بک‌اند هنوز endpoint هشدارها را فاز بعدی می‌سازد).
  ساختار طوری چیده شده که وقتی API آماده شد فقط داده عوض شود.
*/
import { AlertTriangle, Droplets } from 'lucide-react'
import { Badge } from '../../components/ui'

const ALERTS = [
  {
    id: 1,
    icon: AlertTriangle,
    chip: 'bg-gold-100 text-gold-600',
    title: 'تأخیر در آبیاری مزرعه نادری',
    body: 'مرحله پنجه‌زنی؛ ۲ روز تأخیر نسبت به برنامه',
    action: 'پیگیری پرونده',
  },
  {
    id: 2,
    icon: Droplets,
    chip: 'bg-sky-100 text-sky-600',
    title: 'ثبت رطوبت پایین خاک',
    body: 'مزرعه اکبری؛ قطعه شمال',
    action: 'مشاهده پرونده',
  },
]

export default function AttentionSection() {
  return (
    <section className="mt-6">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold text-gold-600">نیازمند توجه</p>
          <h2 className="mt-0.5 text-base font-black">هشدارهای مزارع</h2>
        </div>
        <Badge tone="gold">{faLength(ALERTS)} مورد</Badge>
      </div>

      <div className="mt-3 rounded-3xl bg-white p-4 shadow-sm">
        {ALERTS.map((alert, index) => {
          const Icon = alert.icon
          return (
            <div key={alert.id} className={index > 0 ? 'border-t border-line pt-3.5 mt-3.5' : ''}>
              <div className="flex items-start justify-start gap-3">
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${alert.chip}`}>
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0 text-right">
                  <span className="block text-sm font-black">{alert.title}</span>
                  <span className="mt-0.5 block text-xs text-muted">{alert.body}</span>
                </span>
              </div>
              <a href="#/files" className="mt-2 flex items-center gap-1 text-xs font-bold text-brand-700">
                {alert.action}
                <span aria-hidden>←</span>
              </a>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function faLength(arr) {
  return arr.length.toLocaleString('fa-IR')
}
