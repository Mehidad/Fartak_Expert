<<<<<<< HEAD
const KEYS = {
  access: 'fartak.accessToken',
  refresh: 'fartak.refreshToken',
  role: 'fartak.role',
  fullName: 'fartak.fullName',
=======
/*
  احراز هویت — ذخیره/خواندن توکن و تشخیص نقش از داخل JWT.
  جریان: اپ لاگین (Next.js) بعد از OTP، ما را با توکن ریدارکت می‌کند؛
  این ماژول توکن را از URL می‌گیرد، در localStorage نگه می‌دارد و URL را تمیز می‌کند.
*/

const KEYS = {
  access: 'fartak.accessToken',
  refresh: 'fartak.refreshToken',
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
}

/* اسم‌های مختلفی که پارامتر توکن در URL ممکن است داشته باشد */
const TOKEN_URL_KEYS = ['token', 'access_token', 'accessToken']

export function setTokens({ accessToken, refreshToken }) {
  if (accessToken) localStorage.setItem(KEYS.access, accessToken)
  if (refreshToken) localStorage.setItem(KEYS.refresh, refreshToken)
}

export const getAccessToken = () => localStorage.getItem(KEYS.access)
export const getRefreshToken = () => localStorage.getItem(KEYS.refresh)
<<<<<<< HEAD
export const getHandoffRole = () => localStorage.getItem(KEYS.role)
export const getHandoffFullName = () => localStorage.getItem(KEYS.fullName)

export const clearTokens = () => {
  localStorage.removeItem(KEYS.access)
  localStorage.removeItem(KEYS.refresh)
  localStorage.removeItem(KEYS.role)
  localStorage.removeItem(KEYS.fullName)
}

/*
  هندآف استاندارد فرتاک — فرمت سایت اصلی:
  http://localhost:5173/#at=<accessToken>&rt=<refreshToken>&role=Expert&name=<نام>
  توکن‌ها داخل hash هستند (نه query) و فقط یک بار باید خوانده و پاک شوند.
*/
function captureHandoff() {
  const hash = window.location.hash
  if (!hash || hash.length < 2) return false

  const params = new URLSearchParams(hash.slice(1))
  const at = params.get('at')
  const rt = params.get('rt')
  if (!at || !rt) return false

  setTokens({ accessToken: at, refreshToken: rt })
  if (params.get('role')) localStorage.setItem(KEYS.role, params.get('role'))
  if (params.get('name')) localStorage.setItem(KEYS.fullName, params.get('name'))

  /* پاک کردن فوری hash — هم برای امنیت، هم اینکه با رفرش دوباره parse نشود */
  history.replaceState(null, '', window.location.pathname + window.location.search)
  return true
}

/* گرفتن توکن از URL: اول هندآف استاندارد (#at=...)، بعد ?token= و #/route?token= */
export function captureTokenFromUrl() {
  if (captureHandoff()) return true

=======
export const clearTokens = () => {
  localStorage.removeItem(KEYS.access)
  localStorage.removeItem(KEYS.refresh)
}

/* گرفتن توکن از URL (هم ?token= و هم #/route?token=) و پاک کردنش از نوار آدرس */
export function captureTokenFromUrl() {
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
  const fromQuery = new URLSearchParams(window.location.search)
  const hashQuery = window.location.hash.includes('?')
    ? new URLSearchParams(window.location.hash.split('?')[1])
    : null

  const pick = (params) => {
    for (const k of TOKEN_URL_KEYS) {
      const v = params?.get(k)
      if (v) return v
    }
    return null
  }

  const accessToken = pick(fromQuery) ?? pick(hashQuery)
  const refreshToken =
    fromQuery.get('refreshToken') ?? fromQuery.get('refresh_token') ?? hashQuery?.get('refreshToken') ?? null

  if (!accessToken) return false

  setTokens({ accessToken, refreshToken })

  /* پاک‌سازی URL تا توکن در تاریخچه مرورگر باقی نماند */
  const cleanQuery = new URLSearchParams(window.location.search)
  const cleanHash = window.location.hash.split('?')[0]
  for (const k of [...TOKEN_URL_KEYS, 'refreshToken', 'refresh_token']) cleanQuery.delete(k)
  const qs = cleanQuery.toString()
  history.replaceState(null, '', window.location.pathname + (qs ? `?${qs}` : '') + cleanHash)
  return true
}

/*
  رمزگشایی بخش payload توکن JWT — بدون هیچ کتابخانه‌ای.
<<<<<<< HEAD
  اگر توکن JWT نبود، null برمی‌گردد و نقش را از هندآف می‌فهمیم.
=======
  اگر توکن JWT نبود (مثلا رشتهٔ مات)، null برمی‌گردد و نقش را فقط از پاسخ API می‌فهمیم.
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
*/
export function decodeJwt(token) {
  try {
    const payload = token.split('.')[1]
    if (!payload) return null
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    return JSON.parse(atob(padded))
  } catch {
    return null
  }
<<<<<<< HEAD
}
=======
}
>>>>>>> 07ec1104b67aff32915e6c8aab2ca9601b0835e9
