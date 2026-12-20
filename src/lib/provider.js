/*
  Provider داده — فقط صفحه‌ها با این فایل کار می‌کنند، نه با api یا mockApi مستقیم.

  منطق: اول بک‌اند واقعی صدا زده می‌شود؛ اگر بک‌اند در دسترس نبود (خطای شبکه،
  مثلا وقتی سرور لوکال روشن نیست یا در پرزنت)، خودکار به mock سوئیچ می‌شود و
  چیپ «حالت نمایشی» در هدر ظاهر می‌شود. خطاهای واقعی API (۴۰۰/۴۰۳/…) همان‌طور
  به بالا پرتاب می‌شوند تا کاربر پیام واقعی ببیند.
*/
import { api } from './api'
import { mockApi } from './mockApi'
import { FORCE_MOCK } from './config'

let demoMode = false
export const isDemoMode = () => demoMode

async function withFallback(liveCall, mockCall) {
  if (FORCE_MOCK) {
    demoMode = true
    return mockCall()
  }
  try {
    return await liveCall()
  } catch (error) {
    if (error?.isNetworkError) {
      demoMode = true
      return mockCall()
    }
    throw error
  }
}

export const data = {
  myRequests: (pageNumber, pageSize) => withFallback(() => api.myRequests(pageNumber, pageSize), () => mockApi.myRequests(pageNumber, pageSize)),
  notifications: (pageNumber, pageSize) => withFallback(() => api.notifications(pageNumber, pageSize), () => mockApi.notifications(pageNumber, pageSize)),
}
