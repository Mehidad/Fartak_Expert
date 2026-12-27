/* هدر اپ — لوگوی برند راست، زنگوله (با بج خوانده‌نشده) و منو چپ */
import { Bell, Menu, Leaf } from 'lucide-react'
import { IconButton } from '../ui'
import { fa } from '../../utils/format'

export default function AppHeader({ unreadCount = 0 }) {
  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.05] bg-white/85 backdrop-blur-xl">
      <div className="flex items-center justify-between px-5 py-3">
        {/* لوگو: نشان برگ در قاب سبز + «فرتاک» + زیرنویس نقش */}
        <a href="#/dashboard" className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-[14px] bg-gradient-to-b from-brand-600 to-brand-800 text-white shadow-soft">
            <Leaf className="size-5 -rotate-45" strokeWidth={2.5} />
          </span>
          <span className="leading-none">
            <span className="block text-base font-black">فرتاک</span>
            <span className="mt-1 block text-[10px] font-bold text-muted">پنل کارشناس</span>
          </span>
        </a>

        <div className="flex items-center gap-2">
          <a href="#/notifications" aria-label="اعلان‌ها" className="relative inline-flex">
            <IconButton icon={Bell} label="اعلان‌ها" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -end-1.5 grid min-w-[18px] place-items-center rounded-full bg-gold-400 px-1 text-[10px] font-black text-white ring-2 ring-white">
                {fa(Math.min(unreadCount, 9))}
                {unreadCount > 9 ? '+' : ''}
              </span>
            )}
          </a>
          <IconButton icon={Menu} label="منو" />
        </div>
      </div>
    </header>
  )
}
