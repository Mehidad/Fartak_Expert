/* Badge — چیپ کوچک؛ مثل بج «۳ مورد» زرد در طرح طراح */
const TONES = {
  gold: 'bg-gold-100 text-gold-600',
  green: 'bg-brand-100 text-brand-700',
  gray: 'bg-black/5 text-muted',
}

export default function Badge({ tone = 'green', className = '', children }) {
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${TONES[tone]} ${className}`}>
      {children}
    </span>
  )
}
