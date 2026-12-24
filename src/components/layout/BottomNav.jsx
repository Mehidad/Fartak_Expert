/*
  ناوبری پایین — چهار تب؛ نواری شناور و گرد که با فاصله از لبه‌ها «می‌شنیند».
  نکتهٔ مهم: نوار داخل یک ردیف هم‌عرض قاب ۴۳۰px وسط‌چین می‌شود، پس روی دسکتاپ
  هرگز کش نیامده و کل عرض مانیتور را نمی‌گیرد (همان ایرادی که در بازبینی دیدیم).
*/
import { Home, FolderOpen, CalendarDays, Leaf } from 'lucide-react'

const TABS = [
  { path: '/dashboard', label: 'داشبورد', icon: Home },
  { path: '/files', label: 'پرونده‌ها', icon: FolderOpen },
  { path: '/visits', label: 'بازدیدها', icon: CalendarDays },
  { path: '/guide', label: 'راهنمای کشت', icon: Leaf },
]

export default function BottomNav({ current }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center">
      <div className="w-full max-w-[430px] px-4 pb-[max(env(safe-area-inset-bottom),14px)]">
        <nav className="pointer-events-auto grid grid-cols-4 gap-1 rounded-[26px] border border-white/70 bg-white/90 p-1.5 shadow-nav backdrop-blur-xl">
          {TABS.map((tab) => {
            const active = current === tab.path
            const Icon = tab.icon
            return (
              <a
                key={tab.path}
                href={`#${tab.path}`}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center gap-1 rounded-[20px] py-1.5 transition ${
                  active ? 'bg-brand-50' : 'hover:bg-black/[0.03]'
                }`}
              >
                <span
                  className={`grid size-8 place-items-center rounded-xl transition ${
                    active ? 'bg-brand-700 text-white shadow-soft' : 'text-muted'
                  }`}
                >
                  <Icon className="size-[18px]" strokeWidth={active ? 2.4 : 2} />
                </span>
                <span className={`text-[10px] leading-none ${active ? 'font-black text-brand-800' : 'font-bold text-muted'}`}>
                  {tab.label}
                </span>
              </a>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
