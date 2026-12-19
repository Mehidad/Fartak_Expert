/*
  SectionHeader — سرتیتر بخش‌ها؛ سمت راست: عنوان + بج تعداد، سمت چپ: لینک «همه»
  مثل «برنامه امروز ۴ مورد» در عکس ۲ و «همه پرونده‌ها ←» در عکس ۱.
*/
import { ArrowLeft } from 'lucide-react'
import Badge from './Badge.jsx'

export default function SectionHeader({ title, badge, badgeTone = 'gold', action, onAction, className = '' }) {
  return (
    <div className={`flex items-center justify-between ${className}`}>
      <div className="flex items-center gap-2">
        <h2 className="text-sm font-black">{title}</h2>
        {/* رندر شرطی: اگر badge داده نشده باشد، هیچی رندر نمی‌شود */}
        {badge && <Badge tone={badgeTone}>{badge}</Badge>}
      </div>
      {action && (
        <button
          type="button"
          onClick={onAction}
          className="flex items-center gap-1 text-xs font-bold text-muted"
        >
          {action}
          <ArrowLeft className="size-3.5" />
        </button>
      )}
    </div>
  )
}
