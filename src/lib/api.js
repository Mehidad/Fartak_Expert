/*
  لایه API — همهٔ صحبت با بک‌اند فرتاک از این فایل می‌گذرد.

  قواعد بک‌اند:
  - همهٔ درخواست‌ها با هدر Authorization: Bearer {accessToken}
  - خطاها با کد 400 و بدنهٔ { code, message, details }
  - شناسه‌ها رشته هستند (اسنوفلِیک ۶۴بیتی)
*/
import { API_BASE } from './config'
import { getAccessToken, getRefreshToken, setTokens } from './auth'

/* خطای استاندارد اپ — صفحه‌ها فقط با همین کار می‌کنند */
export class ApiError extends Error {
  constructor(status, payload) {
    super(payload?.message ?? `خطای ${status}`)
    this.status = status
    this.code = payload?.code
    this.details = payload?.details
  }
}

/* خطای شبکه (بک‌اند در دسترس نیست) — بدون هیچ جایگزین mock، خطای واقعی به بالا پرتاب می‌شود */
const networkError = () => Object.assign(new Error('اتصال به سرور فرتاک برقرار نشد؛ اینترنت یا سرور را بررسی کنید.'), { isNetworkError: true })

async function tryRefresh() {
  const refreshToken = getRefreshToken()
  if (!refreshToken) return false
  try {
    const res = await fetch(`${API_BASE}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
    if (!res.ok) return false
    const data = await res.json()
    setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken })
    return true
  } catch {
    return false
  }
}

async function request(path, { method = 'GET', body } = {}, retry = true) {
  const token = getAccessToken()
  let res
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    })
  } catch {
    throw networkError()
  }

  /* توکن منقضی → یک‌بار refresh و تلاش دوباره */
  if (res.status === 401 && retry) {
    const refreshed = await tryRefresh()
    if (refreshed) return request(path, { method, body }, false)
  }

  if (!res.ok) {
    let payload = null
    try {
      payload = await res.json()
    } catch {
      /* بدنهٔ خالی */
    }
    throw new ApiError(res.status, payload)
  }

  return res.status === 204 ? null : res.json()
}

export const api = {
  /* اعلان‌های کاربر لاگین‌شده — جدیدترین اول */
  notifications: (pageNumber = 1, pageSize = 20) =>
    request(`/api/notifications/my?pageNumber=${pageNumber}&pageSize=${pageSize}`),

  /* پرونده‌های تخصیص‌یافته به کارشناس جاری — فقط نقش Expert */
  myRequests: (pageNumber = 1, pageSize = 10) =>
    request(`/api/experts/me/requests?pageNumber=${pageNumber}&pageSize=${pageSize}`),

  /*
    جزئیات کامل یک پرونده (نیازمندی بک‌اند — GET /api/experts/me/requests/{id}).
    شکل پاسخ باید همان SupplyRequestDetailDto بک‌اند باشد؛ همهٔ آیتم‌هایی که
    کشاورز در فرم پر کرده (مساحت کل زمین، سطح زیر کشت گندم، مالکیت زمین، رقم گندم،
    نشانی زمین، وضعیت آزمون خاک، منبع آب، کیفیت دسترسی به آب، روش آبیاری، نیازها،
    توضیحات تکمیلی، مختصات) در همین DTO هست — فرانت هیچ فیلد اضافه‌ای نمی‌خواهد
    (بدون شوری خاک و بدون فیلد خارج از فرم کشاورز). اگر هنوز آماده نبود، provider
    از روی آیتم واقعی لیست می‌سازد (detailComplete:false) و ردیف‌های خالی مخفی می‌شوند.
  */
  fileDetail: (id) => request(`/api/experts/me/requests/${id}`),

  /*
    ثبت بازدید کارشناس (نیازمندی بک‌اند — POST /api/experts/me/requests/{id}/visits).
    بدنه: { statusOptionCode, statusOptionTitle, statusNotes, recommendedAttachments[],
            scheduledAtUtc, visitKind, reviewItemKeys[], farmerNotice, reviewNotes,
            checklistItems[{key,checked,condition}],
            checklistNotes, photos[{fileName,contentType,dataBase64}] }

    statusOptionCode/Title — «وضعیت جدید پرونده» فرم ۱؛ گزینه‌ها از lookup مشترک
    request-status-options بک‌اند می‌آید (کد + عنوان با هم ارسال می‌شود تا به lookup
    سمت بک‌اند وصل شود).
    recommendedAttachments — ضمیمه‌های پیشنهادی کارشناس (farm_photos / soil_sampling).
    reviewItemKeys — «موارد بررسی در بازدید» فرم ۲؛ گزینه‌ها از lookup مشترک
    visit-review-items بک‌اند می‌آید.

    farmerNotice — توضیح مختصر برای کشاورز و ایجنت کشاورز؛ بک‌اند با ثبت زمان،
    همین متن را برای هر دو ارسال می‌کند (اعلان + پیامک) و وضعیت تأییدشان
    «در انتظار تأیید» ذخیره می‌شود تا با تأیید یا درخواست تغییر زمان به‌روز شود.

    پاسخ: { requestId, trackingCode, statusCode, scheduledAtUtc,
            approvals[{role, roleTitle, status, statusTitle}], submittedAtUtc }

    جریان دو فازی UI — هر دو فاز با همین endpoint:
    - فاز زمان‌بندی (پیش از بازدید مزرعه): بدنهٔ کامل با checklistItems خالی و
      checklistNotes و photos تهی — یعنی «زمان‌بندی ثبت شد، منتظر تأیید کشاورز».
    - فاز گزارش میدانی (پس از بازدید): همان endpoint با بدنهٔ کامل (چک‌لیست + عکس‌ها).
      بک‌اند اگر برای همین پرونده بازدیدِ بدون‌گزارشی دارد، همان رکورد را به‌روزرسانی
      کند (upsert) نه اینکه رکورد دوم بسازد.

    قرارداد کامل بک‌اند در docs/BACKEND_API.md مخزن همین پرونده مستند شده است.
  */
  createVisit: (requestId, payload) =>
    request(`/api/experts/me/requests/${requestId}/visits`, { method: 'POST', body: payload }),
}
