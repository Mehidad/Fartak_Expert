/*
  بخش «هشدارهای مزارع» — کاملاً دیتامحور؛ متن‌های ساختگی حذف شده و
  هشدارها از وضعیت واقعی پرونده‌های تخصیص‌یافته ساخته می‌شوند:
  - پرونده تخصیص‌یافته که هنوز بازدیدی برایش ثبت نشده → «نیازمند ثبت بازدید»
  - پرونده‌ای که زمان بازدید دارد ولی گزارش ثبت نشده → «در انتظار تکمیل گزارش»
  تا endpoint اختصاصی هشدارها (نیازمندی فاز بعد بک‌اند) آماده شود.
*/
import { CalendarClock, FileWarning, ArrowLeft } from 'lucide-react'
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
        chip: 'bg-gold-100 text-gold-600 ring-1 ring-gold-300/50',
        title: `پرونده ${r.trackingCode} هنوز بازدید نشده`,
        body: `${r.farmerFullName} • ${r.landAddress}`,
        href: `#/visit/${r.id}`,
        action: 'ثبت بازدید',
      })
    } else if (r.statusCode === 'visit_scheduled') {
      alerts.push({
        id: `report-${r.id}`,
        icon: CalendarClock,
        chip: 'bg-sky-100 text-sky-600 ring-1 ring-sky-200/60',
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

  return (
    <section className="mt-6">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold text-gold-600">نیازمند توجه</p>
          <h2 className="mt-0.5 text-[15px] font-black">هشدارهای مزارع</h2>
        </div>
        <Badge tone="gold">{fa(alerts.length)} مورد</Badge>
      </div>

      <div className="mt-3 rounded-[22px] bg-white p-4 shadow-soft ring-1 ring-black/[0.04]">
        {alerts.map((alert, index) => {
          const Icon = alert.icon
          return (
            <div key={alert.id} className={index > 0 ? 'border-t border-line/80 pt-3.5 mt-3.5' : ''}>
              <div className="flex items-start justify-start gap-3">
                <span className={`grid size-10 shrink-0 place-items-center rounded-[14px] ${alert.chip}`}>
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0 text-right">
                  <span className="block text-sm font-black">{alert.title}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted">{alert.body}</span>
                </span>
              </div>
              <a href={alert.href} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-brand-700 transition hover:text-brand-600">
                {alert.action}
                <ArrowLeft className="size-3.5" />
              </a>
            </div>
          )
        })}
      </div>
    </section>
  )
}
