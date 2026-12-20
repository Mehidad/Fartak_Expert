/*
  AccessDenied — کاربر توکن دارد ولی نقشش Expert نیست، یا اصلاً توکنی نیست
  و آدرس اپ لاگین هم تنظیم نشده است.
*/
import { ShieldAlert, RefreshCw } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'

export default function AccessDenied({ mode = 'denied' }) {
  const { user, logout } = useAuth()

  return (
    <div className="grid min-h-dvh place-items-center px-6">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 text-center shadow-sm">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-gold-100 text-gold-600">
          <ShieldAlert className="size-7" />
        </span>
        <h1 className="mt-4 text-base font-black">دسترسی ندارید</h1>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          {mode === 'denied'
            ? `این پنل فقط برای کاربران با نقش «کارشناس» است. نقش فعلی: ${user?.role ?? 'نامشخص'}`
            : 'برای استفاده از پنل کارشناس، ابتدا از طریق صفحه ورود فرتاک وارد شوید.'}
        </p>
        <button
          type="button"
          onClick={logout}
          className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2.5 text-xs font-bold text-white"
        >
          <RefreshCw className="size-4" />
          ورود مجدد
        </button>
      </div>
    </div>
  )
}
