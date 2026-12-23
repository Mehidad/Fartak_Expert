/*
  AuthContext — وضعیت ورود در کل اپ.

  status ها:
  - boot    : در حال بررسی توکن
  - ok      : کارشناس وارد شده
  - anon    : توکنی نیست (رفتن به اپ لاگین)
  - denied  : توکن هست ولی نقش Expert نیست
*/
import { createContext, useContext, useEffect, useState } from 'react'
import {
  captureTokenFromUrl,
  getAccessToken,
  clearTokens,
  decodeJwt,
  getHandoffRole,
  getHandoffFullName,
} from '../lib/auth'
import { LOGIN_URL, FORCE_MOCK } from '../lib/config'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [state, setState] = useState({ status: 'boot', user: null })

  useEffect(() => {
    captureTokenFromUrl()

    /* حالت نمایشی (بدون بک‌اند): خودکار کارشناس فرضی */
    if (FORCE_MOCK) {
      setState({ status: 'ok', user: { fullName: 'مهندس کریمی', role: 'Expert', demo: true } })
      return
    }

    const token = getAccessToken()
    if (!token) {
      setState({ status: 'anon', user: null })
      return
    }

    const claims = decodeJwt(token)

    /* نقش: اول هندآف سایت اصلی، بعد claim داخل JWT، بعد پیش‌فرض Expert.
       مقایسه case-insensitive تا «expert» و «Expert» هر دو قبول شوند. */
    const role = (getHandoffRole() || claims?.role || 'Expert').toString().trim()
    const fullName =
      getHandoffFullName() || claims?.fullName || claims?.unique_name || claims?.name || 'کارشناس فرتاک'

    /* اگر نقش معلوم بود و Expert نبود → رد می‌شود */
    if (role.toLowerCase() !== 'expert') {
      setState({ status: 'denied', user: { fullName, role } })
      return
    }
    setState({ status: 'ok', user: { fullName, role: 'Expert' } })
  }, [])

  /* بدون توکن → به صفحه ورود سایت اصلی، و بعد از لاگین برگشت به همین آدرس */
  useEffect(() => {
    if (state.status !== 'anon' || !LOGIN_URL) return
    const back = encodeURIComponent(window.location.href)
    window.location.href = `${LOGIN_URL}/auth?return=${back}`
  }, [state.status])

  const logout = () => {
    clearTokens()
    window.location.reload()
  }

  return <AuthContext.Provider value={{ ...state, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
