/*
  بخش «بازدید بعدی» — فعلاً با دیتای demo (زمان‌بندی بازدید فاز بعدی بک‌اند است).
  کارت عکس تیره + چک‌لیست + سه دکمه، دقیقاً مطابق طرح.
*/
import { Clock, MapPin, Check, ClipboardList, Navigation, CalendarDays } from 'lucide-react'
import { Button } from '../../components/ui'
import fieldPhoto from '../../assets/field-photo.jpg'

const NEXT_VISIT = {
  when: 'پنجشنبه، ۲۶ آذر • ۱۰:۳۰',
  trackingCode: 'FT-1403-0291',
  farmName: 'مزرعه علی اکبری',
  location: 'آقدره، روستای درگز',
  checklist: ['بررسی جوانه‌زنی', 'سنجش (رطوبت) خاک', 'کنترل علف‌های هرز'],
}

export default function NextVisitSection() {
  const visit = NEXT_VISIT
  return (
    <section className="mt-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] text-muted">برنامه پیش رو</p>
          <h2 className="mt-0.5 text-base font-black">بازدید بعدی</h2>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-gold-100 px-3 py-1.5 text-xs font-bold text-gold-700">
          <Clock className="size-3.5" />
          {visit.when}
        </span>
      </div>

      <div className="mt-3 overflow-hidden rounded-3xl shadow-sm">
        {/* عکس تیره مزرعه با اطلاعات روی آن */}
        <div className="relative">
          <img src={fieldPhoto} alt={visit.farmName} className="h-44 w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />
          <div className="absolute inset-x-0 bottom-0 p-4 text-white">
            <p className="text-right font-mono text-[11px] text-white/70" dir="ltr">{visit.trackingCode}</p>
            <p className="mt-0.5 text-sm font-black">{visit.farmName}</p>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-white/80">
              <MapPin className="size-3.5" />
              {visit.location}
            </p>
          </div>
        </div>

        {/* چک‌لیست + دکمه‌ها */}
        <div className="bg-white p-4">
          <ul className="space-y-2.5">
            {visit.checklist.map((item) => (
              <li key={item} className="flex items-center gap-2 text-xs font-bold text-ink">
                <Check className="size-4 text-brand-600" strokeWidth={3} />
                {item}
              </li>
            ))}
          </ul>

          <Button variant="primary" full icon={ClipboardList} className="mt-4">
            چک‌لیست بازدید
          </Button>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button variant="secondary" icon={Navigation}>مسیریابی</Button>
            <Button variant="secondary" icon={CalendarDays}>تغییر زمان</Button>
          </div>
        </div>
      </div>
    </section>
  )
}
