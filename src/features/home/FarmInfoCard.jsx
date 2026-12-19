/*
  FarmInfoCard — کارت پایین عکس ۲: «مشخصات مزرعه / تحمل کربن ۸۷٪»
  + ردیف سه‌تایی آمار با جداکننده عمودی.
  نکته RTL: برای خط عمودی بین ستون‌ها از border-s (مرز منطقی = سمت شروع)
  استفاده می‌کنیم نه border-r، تا در راست‌به‌چپ خودکار درست بایستد.
*/
import { Card, ProgressBar } from '../../components/ui'
import { farmProfile } from '../../data/mock.js'
import { fa } from '../../utils/format.js'

export default function FarmInfoCard() {
  return (
    <Card className="space-y-4">
      <p className="text-[11px] text-muted">مشخصات مزرعه</p>

      <div className="flex items-center justify-between">
        <span className="text-lg font-black text-brand-700">{fa(farmProfile.carbon)}٪</span>
        <p className="text-sm font-black">تحمل کربن</p>
      </div>

      <ProgressBar value={farmProfile.carbon} />

      <div className="grid grid-cols-3">
        {farmProfile.stats.map((s, i) => (
          <div
            key={s.id}
            className={`py-1 text-center ${i > 0 ? 'border-s border-black/5' : ''}`}
          >
            <p className="text-base font-black">{fa(s.value)}</p>
            <p className="mt-0.5 text-[10px] text-muted">{s.label}</p>
          </div>
        ))}
      </div>
    </Card>
  )
}
