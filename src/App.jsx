/*
  App = ریشه اپ.

  ساختار: AuthProvider (توکن و نقش) → Shell (هدر + صفحه جاری با hash-router + ناوبری پایین).
<<<<<<< HEAD
  صفحه‌ها: داشبورد (/dashboard)، همه پرونده‌ها (/files)، جزئیات پرونده (/file/{id})،
  پیام‌ها (/notifications)، بازدیدها و راهنمای کشت فعلاً «به‌زودی» (فاز بعدی بک‌اند).
=======
  صفحه‌ها: داشبورد (/dashboard)، همه پرونده‌ها (/files)، پیام‌ها (/notifications)،
  جریان ثبت بازدید (/visit/{id}) و جزئیات پرونده (/file/{id}).
  بازدیدها و راهنمای کشت فعلاً «به‌زودی» (فاز بعدی بک‌اند).
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
*/
import { useEffect, useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import AppHeader from './components/layout/AppHeader.jsx'
import BottomNav from './components/layout/BottomNav.jsx'
import DashboardScreen from './features/dashboard/DashboardScreen.jsx'
import FilesScreen from './features/files/FilesScreen.jsx'
import FileDetailsScreen from './features/files/FileDetailsScreen.jsx'
<<<<<<< HEAD
=======
import VisitWizardScreen from './features/visit/VisitWizardScreen.jsx'
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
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
    return <div className="grid min-h-dvh place-items-center text-sm text-muted">در حال بارگذاری…</div>
  }
  if (status === 'denied') return <AccessDenied mode="denied" />
  if (status === 'anon') return <AccessDenied mode="anon" />

  let screen
  if (route.startsWith('/file/')) {
    /* #/file/{id} — صفحه جزئیات پرونده */
    screen = <FileDetailsScreen id={route.slice('/file/'.length)} />
<<<<<<< HEAD
=======
  } else if (route.startsWith('/visit/')) {
    /* #/visit/{id}?step=N — جریان ۴ فرمی ثبت بازدید */
    const [visitId, visitQuery] = route.slice('/visit/'.length).split('?')
    screen = <VisitWizardScreen id={visitId} query={visitQuery ?? ''} />
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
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
    <div className="min-h-dvh pb-24">
      <AppHeader unreadCount={unread} />
      {isDemoMode() && (
        <p className="mx-auto max-w-md px-5 pt-2 text-center text-[10px] font-bold text-gold-600">
          حالت نمایشی — بک‌اند متصل نیست و داده‌ها آزمایشی است
        </p>
      )}
      <main className="mx-auto w-full max-w-md px-5 py-4">{screen}</main>
      <BottomNav current={route} />
    </div>
  )
}
