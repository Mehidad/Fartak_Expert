/* بنر خوش‌آمد سبز تیره — بج «بخش کارشناسی»، نام کارشناس و وضعیت پرونده‌ها */
import { Leaf } from 'lucide-react'

/* برگ تزئینی کم‌رنگ سمت چپ بنر — فقط چند مسیر SVG ساده */
function LeafDecor({ className }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden>
      <path d="M50 95 C50 60 50 30 50 5" />
      <path d="M50 25 C38 22 30 14 28 4 C40 6 48 14 50 25 Z" />
      <path d="M50 45 C62 42 70 34 72 24 C60 26 52 34 50 45 Z" />
      <path d="M50 65 C38 62 30 54 28 44 C40 46 48 54 50 65 Z" />
      <path d="M50 85 C62 82 70 74 72 64 C60 66 52 74 50 85 Z" />
    </svg>
  )
}

export default function WelcomeBanner({ name, subtitle }) {
  return (
    <section className="relative overflow-hidden rounded-[24px] bg-gradient-to-bl from-brand-700 via-brand-900 to-[#0a2e1f] p-5 text-white shadow-lift ring-1 ring-white/10">
      {/* هایلایت شیشه‌ای بالای بنر */}
      <span className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/10 to-transparent" aria-hidden />
      <LeafDecor className="absolute -bottom-10 -left-8 size-44 text-white/[0.08]" />
      <LeafDecor className="absolute -top-10 -right-10 size-36 rotate-180 text-white/[0.05]" />

      <span className="relative inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-black text-gold-300 ring-1 ring-white/15">
        <Leaf className="size-3" />
        بخش کارشناسی
      </span>
      <h1 className="relative mt-2.5 text-xl font-black">سلام، {name}!</h1>
      <p className="relative mt-1 text-xs leading-relaxed text-white/75">{subtitle}</p>
    </section>
  )
}
