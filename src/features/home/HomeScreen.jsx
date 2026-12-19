/*
  HomeScreen — صفحه اصلی کارشناس؛ ترکیب دقیق عکس ۱ و عکس ۲ طراح
  (عکس ۲ ادامه اسکرول همان صفحه است).
  این فایل فقط «مونتاژ» می‌کند؛ هر بلوک، کامپوننت خودش را دارد.
*/
import { Plus, Bell, Menu, Leaf, ArrowLeft } from 'lucide-react'
import { IconButton, StatCard, Badge } from '../../components/ui'
import ActionFilesCard from './ActionFilesCard.jsx'
import AlertCard from './AlertCard.jsx'
import TodayPlanCard from './TodayPlanCard.jsx'
import FarmInfoCard from './FarmInfoCard.jsx'
import { currentUser, summary, dashboardStats, farmAlerts } from '../../data/mock.js'
import { fa, faToday } from '../../utils/format.js'

export default function HomeScreen() {
  return (
    <div className="min-h-dvh">
      <div className="mx-auto w-full max-w-md px-5 pb-12">
        {/* هدر: لوگو راست، اعلان و منو چپ */}
        <header className="flex items-center justify-between py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-11 place-items-center rounded-2xl bg-brand-700">
              <Leaf className="size-5 text-white" />
            </span>
            <div>
              <p className="text-base font-black">فرتاک</p>
              <p className="text-xs text-muted">پنل کارشناس</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <IconButton icon={Bell} label="اعلان‌ها" />
            <IconButton icon={Menu} label="منو" />
          </div>
        </header>

        {/* دکمه شناور + (چپ صفحه، درست مثل عکس ۱) */}
        <div className="flex justify-end">
          <button
            type="button"
            aria-label="ثبت درخواست جدید"
            className="grid size-12 place-items-center rounded-2xl bg-brand-700 text-white shadow-md transition active:scale-95"
          >
            <Plus className="size-6" />
          </button>
        </div>

        {/* خوش‌آمد + تاریخ شمسی واقعی */}
        <section className="mt-4">
          <h1 className="text-xl font-black">صبح بخیر {currentUser.name}</h1>
          <p className="mt-1 text-xs text-muted">{faToday()}</p>
          <p className="mt-0.5 text-xs text-muted">
            امروز {fa(summary.visits)} بازدید دارید و {fa(summary.actions)} مورد نیازمند اقدام است
          </p>
        </section>

        {/* ۴ کارت آماری — همان فیلدهای عکس ۱ */}
        <section className="mt-6">
          <div className="grid grid-cols-2 gap-3">
            {dashboardStats.map((s) => (
              <StatCard key={s.id} {...s} />
            ))}
          </div>
        </section>

        {/* لینک «همه پرونده‌ها» چپ‌چین + جدول پرونده‌ها */}
        <section className="mt-6 space-y-3">
          <div className="flex justify-end">
            <button type="button" className="flex items-center gap-1 text-xs font-bold text-muted">
              همه پرونده‌ها
              <ArrowLeft className="size-3.5" />
            </button>
          </div>
          <ActionFilesCard />
        </section>

        {/* هشدارهای مزارع — سرصفحه مثل عکس ۲: ریزمتن راست، بج چپ */}
        <section className="mt-6">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-muted">نیازمند اقدام</span>
            <Badge tone="gold">۳ مورد</Badge>
          </div>
          <h2 className="mt-1 text-base font-black">هشدارهای مزارع</h2>
          <div className="mt-3 space-y-3">
            {farmAlerts.map((a) => (
              <AlertCard key={a.id} {...a} />
            ))}
          </div>
        </section>

        {/* برنامه امروز */}
        <section className="mt-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black">برنامه امروز</h2>
            <Badge tone="gold">۴ مورد</Badge>
          </div>
          <TodayPlanCard />
        </section>

        {/* مشخصات مزرعه */}
        <section className="mt-6">
          <FarmInfoCard />
        </section>
      </div>
    </div>
  )
}
