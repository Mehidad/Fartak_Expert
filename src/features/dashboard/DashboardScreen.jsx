/*
  DashboardScreen — صفحه اول کارشناس.
  دو حالت دارد (دقیقاً مثل دو فریم فیگما):
  - «Empty State»: وقتی هیچ پرونده‌ای تخصیص نیافته
  - «Dashboard Karshenas»: وقتی پرونده هست
*/
import { useEffect, useState } from 'react'
import { FolderOpen, ArrowLeft, RefreshCw } from 'lucide-react'
import WelcomeBanner from './WelcomeBanner.jsx'
import NotifStrip from './NotifStrip.jsx'
import FileCard from './FileCard.jsx'
import EmptyFilesCard from './EmptyFilesCard.jsx'
import AttentionSection from './AttentionSection.jsx'
import NextVisitSection from './NextVisitSection.jsx'
import { Badge, Button } from '../../components/ui'
import { useAuth } from '../../context/AuthContext.jsx'
import { data } from '../../lib/provider'
import { PAGE_SIZE_REQUESTS, PAGE_SIZE_NOTIFICATIONS } from '../../lib/config'
import { fa } from '../../utils/format'

export default function DashboardScreen() {
  const { user } = useAuth()
  const [state, setState] = useState({ loading: true, requests: null, totalCount: 0, unread: 0, error: null })

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        /* هر دو درخواست موازی — پرونده‌ها و اعلان‌ها */
        const [requests, notifications] = await Promise.all([
          data.myRequests(1, PAGE_SIZE_REQUESTS),
          data.notifications(1, PAGE_SIZE_NOTIFICATIONS),
        ])
        if (!alive) return
        setState({
          loading: false,
          requests: requests.items,
          totalCount: requests.totalCount,
          unread: notifications.items.filter((n) => !n.isRead).length,
        })
      } catch (error) {
        if (alive) setState({ loading: false, requests: null, error })
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  if (state.loading) return <LoadingState />
  if (state.error) return <ErrorState error={state.error} />

  const isEmpty = state.totalCount === 0

  return (
    <>
      <WelcomeBanner
        name={user?.fullName}
        subtitle={isEmpty ? 'پرونده‌ای به شما تخصیص نیافته است.' : `${fa(state.totalCount)} پرونده به شما تخصیص یافته است.`}
      />

      {state.unread > 0 && <NotifStrip count={state.unread} />}

      {/* پرونده‌های من */}
      <section className="mt-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[15px] font-black">پرونده‌های من</h2>
          <Badge tone="green">{fa(state.totalCount)} پرونده</Badge>
        </div>
        <p className="mt-1.5 text-xs text-muted">فرتاک پرونده‌ها را خودکار تخصیص می‌دهد؛ نیازی به پذیرش پرونده نیست.</p>

        <div className="mt-3">
          {isEmpty ? (
            <EmptyFilesCard />
          ) : (
            <div className="space-y-3">
              {state.requests.slice(0, 3).map((r) => (
                <FileCard key={r.id} request={r} />
              ))}
              {state.totalCount > 3 && (
                <a
                  href="#/files"
                  className="flex items-center justify-center gap-1.5 rounded-2xl bg-white py-3 text-xs font-black text-brand-700 shadow-soft ring-1 ring-black/[0.04] transition hover:bg-brand-50/60 active:scale-[0.99]"
                >
                  مشاهده همه {fa(state.totalCount)} پرونده
                  <ArrowLeft className="size-3.5" />
                </a>
              )}
            </div>
          )}
        </div>
      </section>

      {/* بازدید بعدی و هشدارها — از دیتای واقعی پرونده‌ها تغذیه می‌شوند (بدون هاردکد مزرعه) */}
      {!isEmpty && (
        <>
          <AttentionSection requests={state.requests} />
          <NextVisitSection requests={state.requests} />
        </>
      )}
    </>
  )
}

/* اسکلت بارگذاری — با ظاهر کارت‌های واقعی تا پرش لِی‌اوت نداشته باشیم */
function LoadingState() {
  return (
    <div className="space-y-4">
      <div className="h-36 animate-pulse rounded-[24px] bg-gradient-to-l from-white to-white/40" />
      <div className="h-16 animate-pulse rounded-[20px] bg-gradient-to-l from-white to-white/40" />
      <div className="h-44 animate-pulse rounded-[22px] bg-gradient-to-l from-white to-white/40" />
    </div>
  )
}

function ErrorState({ error }) {
  return (
    <div className="mt-16 rounded-[24px] bg-white p-6 text-center shadow-soft ring-1 ring-black/[0.04]">
      <span className="mx-auto grid size-14 place-items-center rounded-[16px] bg-gold-100 text-gold-600 ring-1 ring-gold-300/50">
        <FolderOpen className="size-7" />
      </span>
      <h2 className="mt-4 text-sm font-black">دریافت پرونده‌ها ممکن نشد</h2>
      <p className="mt-2 text-xs leading-relaxed text-muted">{error?.message}</p>
      <Button variant="primary" size="md" icon={RefreshCw} className="mt-4" onClick={() => window.location.reload()}>
        تلاش مجدد
      </Button>
    </div>
  )
}
