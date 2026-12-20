/*
  NotificationsScreen — اعلان‌ها:
  GET /api/notifications/my — عنوان + بدنه + زمان نسبی + نقطه خوانده‌نشده.
  نکته بک‌اند: هنوز endpoint «علامت‌گذاری خوانده‌شده» وجود ندارد → دکمه‌ای برایش نمی‌سازیم.
  کلیک روی اعلان تخصیص → رفتن به لیست پرونده‌ها (relatedEntityType/Id برای فاز بعد نگه داشته می‌شود).
*/
import { useEffect, useState } from 'react'
import { BellRing } from 'lucide-react'
import { data } from '../../lib/provider'
import { PAGE_SIZE_NOTIFICATIONS } from '../../lib/config'
import { relativeTime, fa } from '../../utils/format'

export default function NotificationsScreen() {
  const [state, setState] = useState({ loading: true, res: null, error: null })

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const res = await data.notifications(1, PAGE_SIZE_NOTIFICATIONS)
        if (alive) setState({ loading: false, res, error: null })
      } catch (error) {
        if (alive) setState({ loading: false, res: null, error })
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  if (state.loading) return <div className="h-64 animate-pulse rounded-3xl bg-white/70" />
  if (state.error) {
    return (
      <div className="mt-16 rounded-3xl bg-white p-6 text-center shadow-sm">
        <h2 className="text-sm font-black">دریافت اعلان‌ها ممکن نشد</h2>
        <p className="mt-2 text-xs text-muted">{state.error.message}</p>
      </div>
    )
  }

  const { items, totalCount } = state.res
  const unread = items.filter((n) => !n.isRead).length

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-black">پیام‌ها</h1>
        {unread > 0 && <BadgeUnread count={unread} />}
      </div>

      {items.length === 0 ? (
        <div className="mt-16 rounded-3xl bg-white p-8 text-center shadow-sm">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-100 text-brand-700">
            <BellRing className="size-7" />
          </span>
          <h2 className="mt-4 text-sm font-black">اعلانی ندارید</h2>
          <p className="mt-2 text-xs text-muted">هر زمان پرونده جدیدی تخصیص یابد، اینجا خبر می‌دهیم.</p>
        </div>
      ) : (
        <div className="mt-3 rounded-3xl bg-white p-2 shadow-sm">
          {items.map((n, index) => (
            <NotificationRow key={n.id} notification={n} divided={index > 0} />
          ))}
        </div>
      )}
    </>
  )
}

function NotificationRow({ notification: n, divided }) {
  /* کلیک روی اعلان تخصیص → لیست پرونده‌ها؛ بقیه اعلان‌ها فعلاً فقط نمایش */
  const Wrapper = n.typeCode === 'supply_request_assigned' ? 'a' : 'div'
  return (
    <Wrapper
      {...(Wrapper === 'a' ? { href: '#/files' } : {})}
      className={`flex items-start justify-between gap-3 rounded-2xl p-3.5 ${divided ? 'border-t border-line' : ''} ${
        Wrapper === 'a' ? 'transition active:bg-surface' : ''
      }`}
    >
      <span className="flex min-w-0 items-start gap-3">
        <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${n.isRead ? 'bg-black/5 text-muted' : 'bg-gold-100 text-gold-600'}`}>
          <BellRing className="size-5" />
        </span>
        <span className="min-w-0 text-right">
          <span className="flex items-center gap-1.5">
            <span className={`truncate text-sm ${n.isRead ? 'font-bold text-ink' : 'font-black text-ink'}`}>{n.title}</span>
            {!n.isRead && <span className="size-2 shrink-0 rounded-full bg-gold-400" aria-label="خوانده‌نشده" />}
          </span>
          <span className="mt-0.5 block text-xs leading-relaxed text-muted">{n.body}</span>
          <span className="mt-1 block text-[11px] text-muted">{n.typeTitle}</span>
        </span>
      </span>
      <span className="shrink-0 pt-1 text-[11px] text-muted">{relativeTime(n.createdAtUtc)}</span>
    </Wrapper>
  )
}

function BadgeUnread({ count }) {
  return (
    <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-bold text-gold-700">
      {fa(count)} خوانده‌نشده
    </span>
  )
}
