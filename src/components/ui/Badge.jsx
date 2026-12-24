/* Badge — چیپ کوچک؛ بج‌های وضعیت با رینگ لطیف تا روی هر پس‌زمینه‌ای جدا بیفتند */
const TONES = {
  gold: 'bg-gold-100 text-gold-700 ring-1 ring-gold-300/60',
  green: 'bg-brand-100 text-brand-700 ring-1 ring-brand-200/70',
  gray: 'bg-black/[0.05] text-muted ring-1 ring-black/[0.03]',
}

export default function Badge({ tone = 'green', className = '', children }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${TONES[tone]} ${className}`}>
      {children}
    </span>
  )
}
