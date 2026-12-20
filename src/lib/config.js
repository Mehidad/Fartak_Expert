/*
  تنظیمات محیط — از فایل .env خوانده می‌شوند (متغیرهایی که با VITE_ شروع شوند).
  نمونه: .env.example را ببین.
*/
export const API_BASE = import.meta.env.VITE_API_BASE ?? 'https://localhost:7063'

/* آدرس اپ لاگین (پروژه Next.js) که بعد از ورود، توکن را به ما ریدارکت می‌کند */
export const LOGIN_URL = import.meta.env.VITE_LOGIN_URL ?? ''

/* حالت نمایشی: همیشه با دیتای mock اجرا شود (برای پرزنت بدون بک‌اند) */
export const FORCE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

/* اندازه صفحه‌ها — همان مقادیری که بک‌اند انتظار دارد */
export const PAGE_SIZE_REQUESTS = 10
export const PAGE_SIZE_NOTIFICATIONS = 20
