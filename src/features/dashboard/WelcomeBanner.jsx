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
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-brand-800 to-[#0b3b28] p-5 text-white shadow-sm">
      <LeafDecor className="absolute -bottom-8 -left-6 size-36 text-white/10" />
      <span className="text-[11px] font-black text-gold-300">بخش کارشناسی</span>
      <h1 className="mt-1 text-xl font-black">سلام، {name}!</h1>
      <p className="mt-1 text-xs text-white/70">{subtitle}</p>
    </section>
  )
}
