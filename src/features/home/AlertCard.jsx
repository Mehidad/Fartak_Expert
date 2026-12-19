/* AlertCard — یک ردیف هشدار؛ مثل دو کارت هشدار عکس ۲ (تنج طلایی، قطره سبز) */
import { Volume2 } from 'lucide-react'
import { Card, Button } from '../../components/ui'

const CHIP_TONES = {
  gold: 'bg-gold-100 text-gold-600',
  green: 'bg-brand-100 text-brand-600',
}

export default function AlertCard({ tone = 'gold', icon: Icon, title, subtitle }) {
  return (
    <Card padding={false} className="p-4">
      <div className="flex items-center gap-3">
        <span className={`grid size-10 shrink-0 place-items-center rounded-2xl ${CHIP_TONES[tone]}`}>
          <Icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{title}</p>
          <p className="truncate text-xs text-muted">{subtitle}</p>
        </div>
        <Button variant="soft" size="sm" icon={Volume2}>پخش</Button>
      </div>
    </Card>
  )
}
