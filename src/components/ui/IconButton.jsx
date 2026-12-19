/* IconButton — دکمه گرد آیکونی؛ مثل منو و زنگوله در هدر عکس ۱ */
export default function IconButton({ icon: Icon, label, onClick, className = '' }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`grid size-10 place-items-center rounded-2xl bg-white text-ink shadow-sm transition active:scale-95 ${className}`}
    >
      <Icon className="size-5" />
    </button>
  )
}
