/* IconButton — دکمه گرد آیکونی؛ منو و زنگوله در هدر */
export default function IconButton({ icon: Icon, label, onClick, className = '' }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`grid size-10 place-items-center rounded-[14px] bg-white text-ink ring-1 ring-black/[0.06] shadow-soft transition hover:bg-surface/70 active:scale-95 ${className}`}
    >
      <Icon className="size-5" />
    </button>
  )
}
