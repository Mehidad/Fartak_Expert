/*
  Provider داده — فقط صفحه‌ها با این فایل کار می‌کنند، نه با api یا mockApi مستقیم.

  منطق: اول بک‌اند واقعی صدا زده می‌شود؛ اگر بک‌اند در دسترس نبود (خطای شبکه،
  مثلا وقتی سرور لوکال روشن نیست یا در پرزنت)، خودکار به mock سوئیچ می‌شود و
  چیپ «حالت نمایشی» در هدر ظاهر می‌شود. خطاهای واقعی API (۴۰۰/۴۰۳/…) همان‌طور
  به بالا پرتاب می‌شوند تا کاربر پیام واقعی ببیند.
<<<<<<< HEAD
=======

  استثنای انتقالی: endpoint جزئیات پرونده (GET .../requests/{id}) هنوز روی بک‌اند
  آماده نیست — پاسخ ۴۰۴/۴۰۵/۵۰۱ با ساختن جزئیات از روی لیست پر می‌شود و چیزی
  نشکن می‌گیرد. endpoint ثبت بازدید هم همین‌طور است؛ تا آماده شدن، ثبت به‌صورت
  محلی انجام و با backendReady:false صریحاً اعلام می‌شود.
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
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

<<<<<<< HEAD
export const data = {
  myRequests: (pageNumber, pageSize) => withFallback(() => api.myRequests(pageNumber, pageSize), () => mockApi.myRequests(pageNumber, pageSize)),
  notifications: (pageNumber, pageSize) => withFallback(() => api.notifications(pageNumber, pageSize), () => mockApi.notifications(pageNumber, pageSize)),
=======
/* آیا endpoint هنوز روی بک‌اند پیاده نشده؟ (مسیر اشتباه/متد اشتباه/پیاده‌نشده) */
const endpointMissing = (error) => error?.status === 404 || error?.status === 405 || error?.status === 501

export const data = {
  myRequests: (pageNumber, pageSize) => withFallback(() => api.myRequests(pageNumber, pageSize), () => mockApi.myRequests(pageNumber, pageSize)),
  notifications: (pageNumber, pageSize) => withFallback(() => api.notifications(pageNumber, pageSize), () => mockApi.notifications(pageNumber, pageSize)),

  /* جزئیات پرونده — اگر endpoint اختصاصی نبود، از روی آیتم لیست می‌سازیم */
  fileDetail: async (id) => {
    try {
      return await withFallback(() => api.fileDetail(id), () => mockApi.fileDetail(id))
    } catch (error) {
      if (endpointMissing(error)) {
        const res = await withFallback(() => api.myRequests(1, 100), () => mockApi.myRequests(1, 100))
        const item = res.items.find((r) => String(r.id) === String(id))
        if (item) return item
        throw new Error('پرونده پیدا نشد')
      }
      throw error
    }
  },

  /* ثبت گزارش بازدید — تا آماده شدن endpoint، ثبت محلی با backendReady:false */
  createVisit: async (fileId, payload) => {
    try {
      return await withFallback(() => api.createVisit(fileId, payload), () => mockApi.createVisit(fileId, payload))
    } catch (error) {
      if (endpointMissing(error)) {
        const local = await mockApi.createVisit(fileId, payload)
        return { ...local, backendReady: false }
      }
      throw error
    }
  },
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
}
