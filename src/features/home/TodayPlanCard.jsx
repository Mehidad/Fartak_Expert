/*
  TodayPlanCard — کارت «برنامه امروز» عکس ۲:
  عنوان، عکس مزرعه با متن روی عکس، چک‌لیست و دو دکمه.
  عکس مزرعه از خودِ طرح طراح بریده شده و به‌صورت asset ایمپورت می‌شود.
*/
import { CheckCircle2, Check, Calendar } from 'lucide-react'
import { Card, Button } from '../../components/ui'
import { todayPlan } from '../../data/mock.js'
import fieldPhoto from '../../assets/field-photo.jpg'

export default function TodayPlanCard() {
  return (
    <Card className="space-y-4">
      <p className="text-sm font-black">{todayPlan.title}</p>

      {/* عکس مزرعه + گرادیان تیره برای خوانا شدن متن روی عکس */}
      <div className="relative overflow-hidden rounded-2xl">
        <img src={fieldPhoto} alt="مزرعه" className="h-28 w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-2.5 right-3 text-white">
          <p className="text-xs font-black">{todayPlan.farmer}</p>
          <p className="text-[10px] opacity-80">{todayPlan.crops}</p>
        </div>
      </div>

      {/* چک‌لیست بازدید */}
      <ul className="space-y-2.5">
        {todayPlan.checklist.map((item) => (
          <li key={item} className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="size-4 shrink-0 text-brand-600" />
            {item}
          </li>
        ))}
      </ul>

      <div className="space-y-3">
        <Button full icon={Check}>تأیید بازدید</Button>
        <Button full variant="secondary" icon={Calendar}>تنظیم زمان</Button>
      </div>
    </Card>
  )
}
