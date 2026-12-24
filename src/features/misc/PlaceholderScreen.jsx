/* صفحه «به‌زودی» برای تب‌هایی که بک‌اندش فاز بعدی است (بازدیدها، راهنمای کشت) */
import { Hourglass } from 'lucide-react'

export default function PlaceholderScreen({ title, description }) {
  return (
    <div className="mt-24 rounded-[24px] bg-white p-8 text-center shadow-soft ring-1 ring-black/[0.04]">
      <span className="mx-auto grid size-14 place-items-center rounded-[16px] bg-brand-100 text-brand-700 ring-1 ring-brand-200/60">
        <Hourglass className="size-7" />
      </span>
      <h1 className="mt-4 text-base font-black">{title}</h1>
      <p className="mx-auto mt-2 max-w-[240px] text-xs leading-relaxed text-muted">{description}</p>
    </div>
  )
}
