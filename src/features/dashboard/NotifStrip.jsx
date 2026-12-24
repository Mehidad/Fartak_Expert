/* نوار اعلان طلایی — «۱ اعلان تخصیص جدید / مشاهده پیام‌ها» با زنگوله و فلش */
import { Bell, ArrowLeft } from 'lucide-react'
import { fa } from '../../utils/format'

export default function NotifStrip({ count, href = '#/notifications' }) {
  return (
    <a
      href={href}
      className="mt-3 flex w-full items-center justify-between rounded-[20px] bg-gradient-to-l from-gold-100 to-gold-50 px-4 py-3.5 shadow-soft ring-1 ring-gold-300/60 transition active:scale-[0.99]"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-white/80 text-gold-600 ring-1 ring-gold-300/50">
          <Bell className="size-5" />
        </span>
        <span className="text-right">
          <span className="block text-sm font-black text-ink">
            {fa(count)} اعلان تخصیص جدید
          </span>
          <span className="mt-0.5 block text-xs text-muted">مشاهده پیام‌ها</span>
        </span>
      </div>
      <ArrowLeft className="size-4 shrink-0 text-gold-500" />
    </a>
  )
}
