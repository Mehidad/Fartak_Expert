/*
  Provider داده — فقط صفحه‌ها با این فایل کار می‌کنند، نه با api یا mockApi مستقیم.

  منطق: اول بک‌اند واقعی صدا زده می‌شود؛ اگر بک‌اند در دسترس نبود (خطای شبکه،
  مثلا وقتی سرور لوکال روشن نیست یا در پرزنت)، خودکار به mock سوئیچ می‌شود و
  چیپ «حالت نمایشی» در هدر ظاهر می‌شود. خطاهای واقعی API (۴۰۰/۴۰۳/…) همان‌طور
  به بالا پرتاب می‌شوند تا کاربر پیام واقعی ببیند.

  استثنای انتقالی: endpoint جزئیات پرونده (GET .../requests/{id}) هنوز روی بک‌اند
  آماده نیست — پاسخ ۴۰۴/۴۰۵/۵۰۱ با ساختن جزئیات از روی لیست پر می‌شود و چیزی
  نشکن می‌گیرد. endpoint ثبت بازدید هم همین‌طور است؛ تا آماده شدن، ثبت به‌صورت
  محلی انجام و با backendReady:false صریحاً اعلام می‌شود.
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

  /*
    ثبت بازدید (فاز زمان‌بندی و فاز گزارش).
    نکتهٔ مهم: اگر endpoint هنوز روی بک‌اند نبود (۴۰۴/۴۰۵/۵۰۱)، هرگز به mockApi
    برنمی‌گردیم — mock فقط شناسه‌های نمایشی خودش را می‌شناسد و با شناسهٔ واقعی
    خطای «پرونده پیدا نشد» می‌داد. پاسخ موفق محلی می‌سازیم (backendReady:false)؛
    پیش‌نویس کامل فرم از قبل در localStorage ذخیره شده و هیچ‌چیز از دست نمی‌رود.
  */
  createVisit: async (fileId, payload) => {
    try {
      return await withFallback(() => api.createVisit(fileId, payload), () => mockApi.createVisit(fileId, payload))
    } catch (error) {
      if (endpointMissing(error)) {
        const reportCompleted = Array.isArray(payload?.checklistItems) && payload.checklistItems.length > 0
        return {
          id: null,
          requestId: String(fileId),
          trackingCode: payload?.trackingCode ?? null,
          statusCode: reportCompleted ? 'reporting' : 'visit_scheduled',
          statusTitle: reportCompleted ? 'تکمیل گزارش' : 'بازدید پیش رو',
          scheduledAtUtc: payload?.scheduledAtUtc ?? null,
          farmerNotice: payload?.farmerNotice ?? null,
          approvals: [
            { role: 'farmer', roleTitle: 'کشاورز', status: 'pending', statusTitle: 'در انتظار تأیید' },
            { role: 'agent', roleTitle: 'ایجنت کشاورز', status: 'pending', statusTitle: 'در انتظار تأیید' },
          ],
          reportCompleted,
          submittedAtUtc: new Date().toISOString(),
          persisted: false,
          backendReady: false,
        }
      }
      throw error
    }
  },
}
