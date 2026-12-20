/*
  FileCard — کارت هر پرونده؛ هم در داشبورد و هم در صفحه «همه پرونده‌ها» استفاده می‌شود.
  نسخه اول جزئیات، از روی فیلدهای لیست ساخته می‌شود (بک‌اند هنوز endpoint جزئیات ندارد).
*/
import { useState } from 'react'
import { ArrowLeft, FileText, FilePlus2, Phone, Wheat } from 'lucide-react'
import { Badge } from '../../components/ui'
import { fa, faNum, faMobile, faDateTime } from '../../utils/format'

export default function FileCard({ request: r, actionLabel = 'مشاهده پرونده' }) {
  const [open, setOpen] = useState(false)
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

      {/* پانویس: وضعیت + لینک بازکردن جزئیات */}
      <div className="border-t border-line px-4 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted">{r.statusTitle}</span>
          <button type="button" onClick={() => setOpen((v) => !v)} className="flex items-center gap-1 text-xs font-bold text-brand-700">
            {open ? 'بستن جزئیات' : actionLabel}
            <ArrowLeft className={`size-3.5 transition-transform ${open ? '-rotate-90' : ''}`} />
          </button>
        </div>

        {open && (
          <div className="mt-3 space-y-3 pb-2 text-xs">
            {/* موبایل با لینک تماس */}
            <a
              href={`tel:${r.farmerMobile}`}
              className="flex items-center justify-between gap-2 rounded-xl bg-surface px-3 py-2 font-bold text-brand-700"
            >
              <span className="flex items-center gap-1.5">
                <Phone className="size-3.5" />
                تماس با کشاورز
              </span>
              <span dir="ltr" className="font-mono">
                {faMobile(r.farmerMobile)}
              </span>
            </a>

            {/* مساحت گندم */}
            <div className="flex items-center justify-between gap-2 px-1">
              <span className="flex items-center gap-1.5 text-muted">
                <Wheat className="size-3.5" />
                سطح گندم
              </span>
              <span className="font-bold">{faNum(r.wheatAreaHectares)} هکتار</span>
            </div>

            {/* نیازها به‌صورت چیپ */}
            {r.needTitles?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 px-1">
                {r.needTitles.map((n) => (
                  <Badge key={n} tone="gray">{n}</Badge>
                ))}
              </div>
            )}

            <p className="px-1 text-[11px] text-muted">تخصیص: {faDateTime(r.assignedAtUtc)}</p>
          </div>
        )}
      </div>
    </article>
  )
}
