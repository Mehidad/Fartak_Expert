/*
  پیش‌نویس فرم بازدید در localStorage — پاسخ به این نیاز:
  «اگر وسط کار اینترنت قطع شود یا صفحه بسته شود، کار ذخیره شده و بعداً می‌شود ادامه داد؟»

  اصول:
  - کلید بر اساس شناسهٔ پرونده است: fartak.visitDraft.{requestId}
  - هر تغییر با تأخیر کوتاه از VisitWizardScreen ذخیره می‌شود (autosave)
  - نسخهٔ (v) برای جلوگیری از خرابی پیش‌نویس‌های قدیمی پس از تغییر شکل فرم
  - عکس‌ها base64 هستند؛ اگر سهمیهٔ localStorage پر شد، عکس‌ها از پیش‌نویس حذف
    می‌شوند تا بقیهٔ فرم حفظ شود (عکس‌ها تا پایان همان نشست در حافظهٔ صفحه‌اند)
  - پیش‌نویس پس از «ثبت نهایی گزارش» پاک می‌شود (clearVisitDraft)
*/
import { useEffect, useState } from 'react'

const DRAFT_VERSION = 1
const key = (id) => `fartak.visitDraft.${id}`

export function loadVisitDraft(id) {
  try {
    const raw = localStorage.getItem(key(id))
    if (!raw) return null
    const draft = JSON.parse(raw)
    if (!draft || draft.v !== DRAFT_VERSION || !draft.form) return null
    return draft
  } catch {
    return null
  }
}

export function saveVisitDraft(id, draft) {
  try {
    localStorage.setItem(key(id), JSON.stringify({ ...draft, v: DRAFT_VERSION }))
    return true
  } catch {
    /* سهمیهٔ حافظه پر است — بدون عکس‌ها تلاش می‌کنیم تا متن فرم حفظ شود */
    try {
      const withoutPhotos = { v: DRAFT_VERSION, ...draft, form: { ...draft.form, photos: [] } }
      localStorage.setItem(key(id), JSON.stringify(withoutPhotos))
      return true
    } catch {
      return false
    }
  }
}

export function clearVisitDraft(id) {
  try {
    localStorage.removeItem(key(id))
  } catch {
    /* noop */
  }
}

/* کلید «امروزِ تهران» — برای باطل کردن ایندکس چیپ‌های روز/ساعتِ پیش‌نویسِ روزهای قبل */
export const tehranDayKey = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tehran' }).format(new Date())

/* وضعیت آنلاین/آفلاین مرورگر — برای بنر «اینترنت قطع است» */
export function useOnlineStatus() {
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine))
  useEffect(() => {
    const up = () => setOnline(true)
    const down = () => setOnline(false)
    window.addEventListener('online', up)
    window.addEventListener('offline', down)
    return () => {
      window.removeEventListener('online', up)
      window.removeEventListener('offline', down)
    }
  }, [])
  return online
}
