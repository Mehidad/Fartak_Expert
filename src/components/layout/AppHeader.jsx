/* هدر اپ — لوگو راست، زنگوله (با بج خوانده‌نشده) و منو چپ؛ مثل طرح فیگما */
import { Bell, Menu, Leaf } from 'lucide-react'
import { IconButton } from '../ui'
import { fa } from '../../utils/format'

export default function AppHeader({ unreadCount = 0 }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-md items-center justify-between px-5 py-3">
        {/* لوگو: علامت طلایی + «فرتاک» */}
        <a href="#/dashboard" className="flex items-center gap-1.5">
          <Leaf className="size-5 -rotate-45 text-gold-400" strokeWidth={2.5} />
          <span className="text-lg font-black">فرتاک</span>
        </a>

        <div className="flex items-center gap-2">
          <a href="#/notifications" aria-label="اعلان‌ها" className="relative inline-flex">
            <IconButton icon={Bell} label="اعلان‌ها" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -end-1 grid min-w-4 place-items-center rounded-full bg-gold-400 px-1 text-[10px] font-black text-white">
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
