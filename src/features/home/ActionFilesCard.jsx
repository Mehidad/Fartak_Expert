/*
  ActionFilesCard — کارت «پرونده‌های نیازمند اقدام» عکس ۱.
  جدول سه‌ستونه با CSS Grid: ستون‌ها با عرض نسبی (fr) و عرض ثابت (auto) تعریف می‌شوند.
*/
import { Card } from '../../components/ui'
import { actionFiles } from '../../data/mock.js'
import { fa } from '../../utils/format.js'

/* سرستون‌ها و ساختار مشترک جدول — عرض ستون‌ها فقط یک‌بار تعریف می‌شود */
const COLS = 'grid grid-cols-[1.1fr_1fr_auto] items-center gap-2'

export default function ActionFilesCard() {
  return (
    <Card className="space-y-3">
      <h2 className="text-sm font-black">پرونده‌های نیازمند اقدام</h2>

      {/* سرستون‌ها */}
      <div className={`${COLS} text-[10px] text-muted`}>
        <span>اقدام‌کننده</span>
        <span>وضعیت اصلی</span>
        <span>اقدام و وضعیت</span>
      </div>

      {/* ردیف‌ها — divide-y خط جداکننده بین ردیف‌ها می‌گذارد */}
      <div className="divide-y divide-black/5">
        {actionFiles.map((row) => (
          <div key={row.id} className={`${COLS} py-2.5`}>
            <div>
              <p className="text-sm font-bold">{row.farmer}</p>
              <p className="text-[11px] text-muted">{row.date}</p>
            </div>
            <p className="text-xs text-muted">{row.status}</p>
            <div className="flex items-center gap-2">
              <span className="text-sm font-black">{fa(row.progress)}٪</span>
              <span className="grid size-6 place-items-center rounded-full bg-brand-700 text-[10px] font-black text-white">
                {fa(row.id)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
