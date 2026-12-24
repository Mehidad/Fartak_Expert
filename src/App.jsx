/*
  App = ریشه اپ.

  ساختار: AuthProvider (توکن و نقش) → Shell (قاب موبایل + هدر + صفحه جاری + ناوبری شناور).
  قاب موبایل: کل اپ در ستون ۴۳۰px وسط صفحه رندر می‌شود؛ روی موبایل تمام‌عرض است و
  روی دسکتاپ مثل یک اپ موبایلیِ واقعی وسط، با پس‌زمینهٔ محیطی در دو طرف دیده می‌شود.
  صفحه‌ها: داشبورد (/dashboard)، همه پرونده‌ها (/files)، پیام‌ها (/notifications)،
  جریان ثبت بازدید (/visit/{id}) و جزئیات پرونده (/file/{id}).
  بازدیدها و راهنمای کشت فعلاً «به‌زودی» (فاز بعدی بک‌اند).
*/
import { useEffect, useState } from 'react'
import { Leaf } from 'lucide-react'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import AppHeader from './components/layout/AppHeader.jsx'
import BottomNav from './components/layout/BottomNav.jsx'
import DashboardScreen from './features/dashboard/DashboardScreen.jsx'
import FilesScreen from './features/files/FilesScreen.jsx'
import FileDetailsScreen from './features/files/FileDetailsScreen.jsx'
import VisitWizardScreen from './features/visit/VisitWizardScreen.jsx'
import NotificationsScreen from './features/notifications/NotificationsScreen.jsx'
import PlaceholderScreen from './features/misc/PlaceholderScreen.jsx'
import AccessDenied from './features/misc/AccessDenied.jsx'
import { useHashRoute } from './lib/useHashRoute.js'
import { data, isDemoMode } from './lib/provider'
import { PAGE_SIZE_NOTIFICATIONS } from './lib/config'

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  )
}

function Shell() {
  const { status } = useAuth()
  const [route] = useHashRoute()
  const [unread, setUnread] = useState(0)

  /* شمارنده خوانده‌نشده برای زنگوله هدر — یک‌بار در سطح پوسته اپ */
  useEffect(() => {
    if (status !== 'ok') return
    let alive = true
    ;(async () => {
      try {
        const res = await data.notifications(1, PAGE_SIZE_NOTIFICATIONS)
        if (alive) setUnread(res.items.filter((n) => !n.isRead).length)
      } catch {
        /* اعلان‌ها برای هدر حیاتی نیستند؛ صفحه داشبورد خطا را نشان می‌دهد */
      }
    })()
    return () => {
      alive = false
    }
  }, [status, route])

  if (status === 'boot') {
    return (
      <div className="grid min-h-dvh place-items-center">
        <div className="flex flex-col items-center gap-3.5">
          <span className="grid size-14 place-items-center rounded-[18px] bg-white shadow-lift ring-1 ring-black/[0.04]">
            <Leaf className="size-7 -rotate-45 text-gold-400" strokeWidth={2.5} />
          </span>
          <p className="text-xs font-bold text-muted">در حال بارگذاری…</p>
        </div>
      </div>
    )
  }
  if (status === 'denied') return <AccessDenied mode="denied" />
  if (status === 'anon') return <AccessDenied mode="anon" />

  let screen
  if (route.startsWith('/file/')) {
    /* #/file/{id} — صفحه جزئیات پرونده */
    screen = <FileDetailsScreen id={route.slice('/file/'.length)} />
  } else if (route.startsWith('/visit/')) {
    /* #/visit/{id}?step=N — جریان ۴ فرمی ثبت بازدید */
    const [visitId, visitQuery] = route.slice('/visit/'.length).split('?')
    screen = <VisitWizardScreen id={visitId} query={visitQuery ?? ''} />
  } else {
    switch (route) {
      case '/files':
        screen = <FilesScreen />
        break
      case '/notifications':
        screen = <NotificationsScreen />
        break
      case '/visits':
        screen = <PlaceholderScreen title="بازدیدها" description="ثبت و برنامه‌ریزی بازدید مزارع در فاز بعدی بک‌اند آماده می‌شود." />
        break
      case '/guide':
        screen = <PlaceholderScreen title="راهنمای کشت" description="راهنمای مرحله‌به‌مرحله کشت محصولات در نسخه بعدی اضافه می‌شود." />
        break
      default:
        screen = <DashboardScreen />
    }
  }

  return (
    /* قاب موبایل: ستون ۴۳۰px وسط؛ هدر و ناوبری شناور دقیقاً هم‌عرض همین قاب می‌مانند */
    <div className="min-h-dvh">
      <div className="app-frame relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-surface">
        <AppHeader unreadCount={unread} />
        {isDemoMode() && (
          <p className="border-b border-gold-200/70 bg-gold-100/80 px-5 py-2 text-center text-[10px] font-black text-gold-700">
            حالت نمایشی — بک‌اند متصل نیست و داده‌ها آزمایشی است
          </p>
        )}
        <main key={route} className="screen-enter w-full flex-1 px-5 pb-36 pt-4">
          {screen}
        </main>
        <BottomNav current={route} />
      </div>
    </div>
  )
}
