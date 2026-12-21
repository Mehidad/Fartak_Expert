/* ناوبری پایین — چهار تب مثل طرح فیگما؛ فعال با چیپ سبز */
import { Home, FolderOpen, CalendarDays, Leaf } from 'lucide-react'

const TABS = [
  { path: '/dashboard', label: 'داشبورد', icon: Home },
  { path: '/files', label: 'پرونده‌ها', icon: FolderOpen },
  { path: '/visits', label: 'بازدیدها', icon: CalendarDays },
  { path: '/guide', label: 'راهنمای کشت', icon: Leaf },
]

export default function BottomNav({ current }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur">
      <div className="mx-auto grid w-full max-w-md grid-cols-4 px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom),8px)]">
        {TABS.map((tab) => {
          const active = current === tab.path
          const Icon = tab.icon
          return (
            <a
              key={tab.path}
              href={`#${tab.path}`}
              className="flex flex-col items-center gap-1 rounded-2xl py-1"
              aria-current={active ? 'page' : undefined}
            >
              <span
                className={`grid size-9 place-items-center rounded-xl transition ${
                  active ? 'bg-brand-700 text-white shadow-sm' : 'text-muted'
                }`}
              >
                <Icon className="size-5" strokeWidth={active ? 2.5 : 2} />
              </span>
              <span className={`text-[10px] leading-none ${active ? 'font-black text-brand-700' : 'font-bold text-muted'}`}>
                {tab.label}
              </span>
            </a>
          )
        })}
      </div>
    </nav>
  )
}
