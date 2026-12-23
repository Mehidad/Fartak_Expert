/*
  فرم ۳ «بررسی اطلاعات» — از فریم Barresi Etelaat فیگما:
  بنر + کارت اطلاعات کشاورز + کارت مشخصات مزرعه — همه از دیتای واقعی پرونده
  (GET /api/experts/me/requests/{id}؛ فیلدهای جدید وقتی بک‌اند بدهد خودکار ظاهر می‌شوند).
  دو دکمه پایین: تأیید سبز + بازگشت برای اصلاح (مثل دو دکمه فیگما).
*/
import { ArrowRight, FolderKanban, MapPinned, Phone, UserRound, Clock3 } from 'lucide-react'
import { Button, Badge } from '../../components/ui'
import { faMobile, faNum, faDigits, faDate } from '../../utils/format'
import { SectionCard, WarnBanner, FieldRow } from './shared.jsx'

export default function ReviewStep({ form, setForm, request, onBack, onNext }) {
  const r = request ?? {}
  const hasCoords = r.latitude != null && r.longitude != null
  const mapsUrl = hasCoords
    ? `https://www.google.com/maps/search/?api=1&query=${r.latitude},${r.longitude}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.landAddress ?? '')}`

  return (
    <div className="space-y-3">
      <WarnBanner icon={Clock3}>
        برای ادامه فرایند، اطلاعات پرونده را با دقت بررسی و تأیید کنید؛ در صورت مغایرت با کشاورز تماس بگیرید.
      </WarnBanner>

      <SectionCard icon={UserRound} title="اطلاعات کشاورز" subtitle="مشخصات فردی و راه ارتباطی">
        <div>
          <FieldRow label="نام و نام خانوادگی">{r.farmerFullName ?? '—'}</FieldRow>
          {r.farmerNationalId && <FieldRow label="کد ملی">{faDigits(r.farmerNationalId)}</FieldRow>}
          <FieldRow label="شماره تماس کشاورز" last>
            <a href={`tel:${r.farmerMobile}`} className="inline-flex items-center gap-1.5 font-mono text-brand-700" dir="ltr">
              <Phone className="size-3.5" />
              {faMobile(r.farmerMobile)}
            </a>
          </FieldRow>
        </div>
      </SectionCard>

      <SectionCard icon={FolderKanban} title="مشخصات مزرعه" subtitle="مشخصات ملک و محصول">
        <div>
          <FieldRow label="کد رهگیری پرونده">
            <span className="font-mono" dir="ltr">{r.trackingCode}</span>
          </FieldRow>
          <FieldRow label="آدرس مزرعه">{r.landAddress ?? '—'}</FieldRow>
          <FieldRow label="مساحت کل">
            {faNum(r.totalAreaHectares)} هکتار
            {r.totalAreaHectares != null && (
              <span className="text-xs font-normal text-muted"> ({faNum(r.totalAreaHectares * 10000)} متر مربع)</span>
            )}
          </FieldRow>
          {r.wheatAreaHectares != null && (
            <FieldRow label="مساحت زیر کشت گندم">{faNum(r.wheatAreaHectares)} هکتار</FieldRow>
          )}
          {/* این دو فیلد از endpoint جزئیات بک‌اند می‌آیند؛ تا آن زمان مخفی می‌مانند */}
          {r.cropTitle && <FieldRow label="نوع محصول">{r.cropTitle}</FieldRow>}
          {r.plantedAtUtc && <FieldRow label="تاریخ کاشت">{faDate(r.plantedAtUtc)}</FieldRow>}
          {r.needTitles?.length > 0 && (
            <FieldRow label="نیازهای اعلام‌شده">
              <span className="flex flex-wrap justify-end gap-1.5">
                {r.needTitles.map((n) => (
                  <Badge key={n} tone="gray">{n}</Badge>
                ))}
              </span>
            </FieldRow>
          )}
          {hasCoords && (
            <FieldRow label="مختصات جغرافیایی">
              <span className="font-mono text-xs" dir="ltr">
                {r.latitude}, {r.longitude}
              </span>
            </FieldRow>
          )}
          <FieldRow label="وضعیت فعلی" last>{r.statusTitle ?? '—'}</FieldRow>
        </div>
      </SectionCard>

      <a
        href={mapsUrl}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-start gap-2.5 rounded-3xl bg-white p-4 text-sm font-bold text-ink shadow-sm transition active:scale-[0.99]"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-700">
          <MapPinned className="size-5" />
        </span>
        <span>
          مشاهده و مسیریابی مزرعه
          <span className="block text-[11px] font-normal text-muted">
            {hasCoords ? 'بر اساس مختصات ثبت‌شده پرونده' : 'بر اساس آدرس مزرعه'}
          </span>
        </span>
      </a>

      <SectionCard icon={UserRound} title="یادداشت تکمیلی کارشناس" subtitle="اختیاری — مغایرت‌ها یا نکات بررسی">
        <textarea
          rows={3}
          value={form.reviewNotes}
          onChange={(e) => setForm((f) => ({ ...f, reviewNotes: e.target.value }))}
          placeholder="در صورت وجود مغایرت در اطلاعات یا نکته مهم درباره مزرعه، اینجا بنویسید…"
          className="w-full resize-none rounded-2xl border border-line bg-white p-3.5 text-sm leading-relaxed outline-none transition placeholder:text-muted focus:border-brand-400"
        />
      </SectionCard>

      {/* دو دکمه پایین — مثل دو دکمه فریم فیگما (سبز تأیید + خنثی بازگشت) */}
      <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
        <Button variant="primary" size="lg" onClick={onNext}>
          تأیید و ادامه به چک‌لیست بازدید
        </Button>
        <Button variant="secondary" size="lg" icon={ArrowRight} onClick={onBack}>
          اصلاح ثبت وضعیت
        </Button>
      </div>
    </div>
  )
}
