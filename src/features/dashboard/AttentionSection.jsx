/*
<<<<<<< HEAD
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
=======
  بخش «هشدارهای مزارع» — کاملاً دیتامحور؛ متن‌های ساختگی («مزرعه نادری»، «مزرعه اکبری»)
  حذف شد. هشدارها از وضعیت واقعی پرونده‌های تخصیص‌یافته ساخته می‌شوند:
  - پرونده تخصیص‌یافته که هنوز بازدیدی برایش ثبت نشده → «نیازمند ثبت بازدید»
  - پرونده‌ای که زمان بازدید دارد ولی گزارش ثبت نشده → «در انتظار تکمیل گزارش»
  تا endpoint اختصاصی هشدارها (نیازمندی فاز بعد بک‌اند) آماده شود.
*/
import { CalendarClock, FileWarning } from 'lucide-react'
import { Badge } from '../../components/ui'
import { fa } from '../../utils/format'

/* حداکثر دو هشدار مهم‌تر — همان ظاهر فیگما با دیتای واقعی */
function buildAlerts(requests = []) {
  const alerts = []
  for (const r of requests) {
    if (alerts.length >= 2) break
    if (r.statusCode === 'assigned') {
      alerts.push({
        id: `visit-${r.id}`,
        icon: FileWarning,
        chip: 'bg-gold-100 text-gold-600',
        title: `پرونده ${r.trackingCode} هنوز بازدید نشده`,
        body: `${r.farmerFullName} • ${r.landAddress}`,
        href: `#/visit/${r.id}`,
        action: 'ثبت بازدید',
      })
    } else if (r.statusCode === 'visit_scheduled') {
      alerts.push({
        id: `report-${r.id}`,
        icon: CalendarClock,
        chip: 'bg-sky-100 text-sky-600',
        title: `در انتظار تکمیل گزارش بازدید ${r.trackingCode}`,
        body: r.nextVisitAtUtc ? 'بازدید زمان‌بندی شده است؛ چک‌لیست را تکمیل کنید' : 'زمان بازدید هنوز ثبت نشده است',
        href: `#/visit/${r.id}?step=4`,
        action: 'تکمیل چک‌لیست',
      })
    }
  }
  return alerts
}

export default function AttentionSection({ requests = [] }) {
  const alerts = buildAlerts(requests)
  if (alerts.length === 0) return null

>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
  return (
    <section className="mt-6">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold text-gold-600">نیازمند توجه</p>
          <h2 className="mt-0.5 text-base font-black">هشدارهای مزارع</h2>
        </div>
<<<<<<< HEAD
        <Badge tone="gold">{faLength(ALERTS)} مورد</Badge>
      </div>

      <div className="mt-3 rounded-3xl bg-white p-4 shadow-sm">
        {ALERTS.map((alert, index) => {
=======
        <Badge tone="gold">{fa(alerts.length)} مورد</Badge>
      </div>

      <div className="mt-3 rounded-3xl bg-white p-4 shadow-sm">
        {alerts.map((alert, index) => {
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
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
<<<<<<< HEAD
              <a href="#/files" className="mt-2 flex items-center gap-1 text-xs font-bold text-brand-700">
=======
              <a href={alert.href} className="mt-2 flex items-center gap-1 text-xs font-bold text-brand-700">
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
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
<<<<<<< HEAD

function faLength(arr) {
  return arr.length.toLocaleString('fa-IR')
}
=======
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
