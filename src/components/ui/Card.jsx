/* Card — کارت سفید گوشه‌گرد با سایهٔ نرم و رینگ مویی؛ پایهٔ همهٔ بخش‌ها */
export default function Card({ padding = true, className = '', children, ...rest }) {
  return (
    <div
      className={`rounded-[22px] bg-white shadow-soft ring-1 ring-black/[0.04] ${padding ? 'p-5' : ''} ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}
