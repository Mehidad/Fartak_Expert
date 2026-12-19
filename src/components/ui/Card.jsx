/* Card — کارت سفید گوشه‌گرد؛ پایهٔ همهٔ بخش‌های طرح طراح */
export default function Card({ padding = true, className = '', children, ...rest }) {
  return (
    <div
      className={`rounded-3xl bg-white shadow-sm ${padding ? 'p-5' : ''} ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}
