/*
  Provider داده — فقط صفحه‌ها با این فایل کار می‌کنند، نه با api مستقیم.

  قانون سخت این فایل: «هیچ دیتای mock یا پاسخ ساختگی وجود ندارد». همهٔ خواندن‌ها
  و نوشتن‌ها فقط با endpointهای واقعی بک‌اند انجام می‌شود؛ خطای واقعی (۴۰۰/۴۰۳/۴۰۴/۵۰۰)
  یا خطای شبکه همان‌طور به بالا پرتاب می‌شود تا صفحه پیام واقعی و دقیق نشان دهد.

  تنها سازشِ مجاز و شفاف: endpoint جزئیات پرونده (GET /api/experts/me/requests/{id})
  هنوز روی بک‌اند آماده نیست — در صورت ۴۰۴/۴۰۵/۵۰۱، جزئیات از روی «آیتم واقعی لیست»
  ساخته می‌شود (همان دیتای واقعی GET /api/experts/me/requests، نه دادهٔ ساختگی) و با
  detailComplete:false اعلام می‌شود که فیلدهای تکمیلی فرم کشاورز هنوز در دسترس نیست؛
  صفحه جزئیات فقط ردیف‌های موجود را نشان می‌دهد و بقیه را مخفی می‌کند.
*/
import { api } from './api'

/* آیا endpoint هنوز روی بک‌اند پیاده نشده؟ (مسیر اشتباه/متد اشتباه/پیاده‌نشده) */
const endpointMissing = (error) => error?.status === 404 || error?.status === 405 || error?.status === 501

export const data = {
  myRequests: (pageNumber, pageSize) => api.myRequests(pageNumber, pageSize),
  notifications: (pageNumber, pageSize) => api.notifications(pageNumber, pageSize),

  /* جزئیات پرونده — اگر endpoint اختصاصی نبود، از روی آیتم واقعی لیست می‌سازیم */
  fileDetail: async (id) => {
    try {
      return await api.fileDetail(id)
    } catch (error) {
      if (endpointMissing(error)) {
        const res = await api.myRequests(1, 100)
        const item = res.items.find((r) => String(r.id) === String(id))
        if (item) return { ...item, detailComplete: false }
        throw new Error('پرونده پیدا نشد')
      }
      throw error
    }
  },

  /*
    ثبت بازدید (فاز زمان‌بندی و فاز گزارش) — فقط endpoint واقعی:
    POST /api/experts/me/requests/{id}/visits
    اگر endpoint هنوز آماده نبود (۴۰۴/۴۰۵/۵۰۱)، خطای شفاف با «مسیر دقیق endpoint»
    پرتاب می‌شود تا کارشناس بداند مشکل کجاست و به بک‌اند منتقل شود؛ هیچ پاسخِ
    موفقِ ساختگی ساخته نمی‌شود. پیش‌نویس فرم از قبل در localStorage ذخیره شده و
    با آماده‌شدن endpoint بدون از دست رفتن اطلاعات ثبت می‌شود.
  */
  createVisit: async (fileId, payload) => {
    try {
      return await api.createVisit(fileId, payload)
    } catch (error) {
      if (endpointMissing(error)) {
        throw new Error(
          'endpoint ثبت بازدید هنوز روی بک‌اند آماده نیست (POST /api/experts/me/requests/{id}/visits). ' +
            'اطلاعات فرم روی همین دستگاه ذخیره شده است؛ پس از آماده‌شدن endpoint همان فرم ثبت می‌شود.',
        )
      }
      throw error
    }
  },
}
