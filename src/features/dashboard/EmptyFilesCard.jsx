/* کارت حالت خالی — وقتی هیچ پرونده‌ای تخصیص نیافته است */
import { FolderOpen } from 'lucide-react'
import fieldPhoto from '../../assets/field-photo.jpg'

export default function EmptyFilesCard() {
  return (
    <article className="overflow-hidden rounded-[24px] border border-gold-300/60 bg-cream shadow-soft">
      <div className="px-6 pt-8 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-[18px] bg-gold-100 text-gold-500 ring-1 ring-gold-300/50">
          <FolderOpen className="size-8" />
        </span>
        <h3 className="mt-5 text-sm font-black">هنوز پرونده‌ای به شما تخصیص نیافته است</h3>
        <p className="mx-auto mt-2 max-w-[260px] text-xs leading-relaxed text-muted">
          نیازی به اقدام از شما نیست. با تخصیصِ اولین پرونده، اعلان آن را در بخش پیام‌ها می‌بینید.
        </p>
      </div>
      <img src={fieldPhoto} alt="مزرعه گندم" className="mt-6 h-44 w-full object-cover" />
    </article>
  )
}
