/*
  لایه API — همهٔ صحبت با بک‌اند فرتاک از این فایل می‌گذرد.

  قواعد بک‌اند:
  - همهٔ درخواست‌ها با هدر Authorization: Bearer {accessToken}
  - خطاها با کد 400 و بدنهٔ { code, message, details }
  - شناسه‌ها رشته هستند (اسنوفلِیک ۶۴بیتی)
*/
<<<<<<< HEAD

import { getAccessToken, getRefreshToken, setTokens } from './auth'
import { API_BASE, LOGIN_URL } from './config'
=======
import { API_BASE } from './config'
import { getAccessToken, getRefreshToken, setTokens } from './auth'

>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
/* خطای استاندارد اپ — صفحه‌ها فقط با همین کار می‌کنند */
export class ApiError extends Error {
  constructor(status, payload) {
    super(payload?.message ?? `خطای ${status}`)
    this.status = status
    this.code = payload?.code
    this.details = payload?.details
  }
}

/* خطای شبکه (بک‌اند در دسترس نیست) — provider با این حالت به mock سوئیچ می‌کند */
const networkError = () => Object.assign(new Error('بک‌اند در دسترس نیست'), { isNetworkError: true })
<<<<<<< HEAD
const REFRESH_BASE = LOGIN_URL || API_BASE
=======

>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
async function tryRefresh() {
  const refreshToken = getRefreshToken()
  if (!refreshToken) return false
  try {
<<<<<<< HEAD
    const res = await fetch(`${REFRESH_BASE}/api/auth/refresh`, {
=======
    const res = await fetch(`${API_BASE}/api/auth/refresh`, {
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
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
<<<<<<< HEAD
=======

  /*
    جزئیات کامل یک پرونده (نیازمندی بک‌اند — GET /api/experts/me/requests/{id}).
    فیلدهای تازه نسبت به لیست: cropTitle، plantedAtUtc، latitude، longitude،
    farmerNationalId، nextVisitAtUtc — اگر هنوز آماده نبود، provider از روی لیست می‌سازد.
  */
  fileDetail: (id) => request(`/api/experts/me/requests/${id}`),

  /*
    ثبت گزارش بازدید کارشناس (نیازمندی بک‌اند — POST /api/experts/me/requests/{id}/visits).
    بدنه: { growthStageCode, growthStageTitle, statusNotes, scheduledAtUtc, visitKind,
            visitNeedKeys, reviewNotes, checklistItems[{key,checked,condition}],
            checklistNotes, photos[{fileName,contentType,dataBase64}] }
  */
  createVisit: (requestId, payload) =>
    request(`/api/experts/me/requests/${requestId}/visits`, { method: 'POST', body: payload }),
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
}
