/*
  FileCard — کارت هر پرونده؛ هم در داشبورد و هم در صفحه «همه پرونده‌ها» استفاده می‌شود.
  لینک «مشاهده پرونده» به صفحه جزئیات می‌رود (#/file/{id}) — جایی که
  اطلاعات کامل + نوار مراحل (Stepper) آن پرونده دیده می‌شود.
*/
import { ArrowLeft, FileText, FilePlus2 } from 'lucide-react'
import { Badge } from '../../components/ui'
import { faNum } from '../../utils/format'

export default function FileCard({ request: r, actionLabel = 'مشاهده پرونده' }) {
  const isNew = r.statusCode === 'assigned'

  return (
    <article className={`rounded-3xl border shadow-sm ${isNew ? 'border-gold-300 bg-cream' : 'border-transparent bg-white'}`}>
      <div className="p-4 pb-3">
        {/* ردیف بالا: کد رهگیری + بج «پرونده جدید» */}
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold text-muted" dir="ltr">
            {r.trackingCode}
          </span>
          {isNew && <Badge tone="gold">پرونده جدید</Badge>}
        </div>

        {/* نام کشاورز + آیکون — آیکون لبه راست، نام چسبیده به آن (مطابق فیگما) */}
        <div className="mt-3 flex items-start justify-start gap-3">
          <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${isNew ? 'bg-gold-100 text-gold-600' : 'bg-brand-100 text-brand-700'}`}>
            {isNew ? <FilePlus2 className="size-5" /> : <FileText className="size-5" />}
          </span>
          <span className="min-w-0 text-right">
            <span className="block text-sm font-black">{r.farmerFullName}</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-muted">
              {r.landAddress} • {faNum(r.totalAreaHectares)} هکتار
            </span>
          </span>
        </div>
      </div>

      {/* پانویس: وضعیت + لینک جزئیات */}
      <div className="border-t border-line px-4 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted">{r.statusTitle}</span>
          <a href={`#/file/${r.id}`} className="flex items-center gap-1 text-xs font-bold text-brand-700">
            {actionLabel}
            <ArrowLeft className="size-3.5" />
          </a>
        </div>
      </div>
    </article>
  )
}
