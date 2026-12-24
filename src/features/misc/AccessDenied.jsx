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
      <div className="w-full max-w-sm rounded-[24px] bg-white/95 p-8 text-center shadow-lift ring-1 ring-black/[0.05] backdrop-blur">
        <span className="mx-auto grid size-14 place-items-center rounded-[16px] bg-gold-100 text-gold-600 ring-1 ring-gold-300/50">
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
          className="mt-5 inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-b from-brand-600 to-brand-700 px-4 py-2.5 text-xs font-bold text-white shadow-[0_10px_24px_-10px_rgba(25,98,63,0.55)] transition active:scale-[0.98]"
        >
          <RefreshCw className="size-4" />
          ورود مجدد
        </button>
      </div>
    </div>
  )
}
