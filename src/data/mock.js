/*
  دیتای mock — همهٔ داده‌های نمایشی اینجا هستند.
  بعداً که بک‌اند وصل شد، فقط این فایل (یا لایهٔ سرویس) عوض می‌شود؛ هیچ کامپوننتی دست‌نخورده می‌ماند.
  آیکون‌ها هم به‌عنوان مرجع کامپوننت داخل دیتا ذخیره می‌شوند.
*/
import { FolderOpen, FileBadge2, ShoppingBag, ClipboardList, TriangleAlert, Droplets } from 'lucide-react'

export const currentUser = { name: 'محمد کریمی' }

/* خط خلاصه زیر تاریخ در خوش‌آمد */
export const summary = { visits: 3, actions: 6 }

/* ۴ کارت آماری داشبورد — ترتیب مهم است: در RTL، آیتم اول = بالا-راست (مثل عکس ۱) */
export const dashboardStats = [
  { id: 1, icon: FolderOpen, tone: 'green', value: 12, label: 'گزارش بازدید', hint: 'یک مورد جدید' },
  { id: 2, icon: FileBadge2, tone: 'gold', value: 'A', label: 'گزارش ممیزی', hint: 'یک مورد جدید' },
  { id: 3, icon: ShoppingBag, tone: 'gold', value: 169, label: 'گزارش خرید', hint: '۸ مورد جدید' },
  { id: 4, icon: ClipboardList, tone: 'green', value: 4, label: 'گزارش بازدید', hint: 'زیر رسیدگی' },
]

/* جدول «پرونده‌های نیازمند اقدام» — با همان فیلدهای عکس ۱ */
export const actionFiles = [
  { id: 1, farmer: 'محمد صادقی', date: '۱۴۰۳/۰۷/۲۱', status: 'در انتظار هماهنگی', progress: 50 },
  { id: 2, farmer: 'علی رضایی', date: '۱۴۰۳/۰۷/۲۲', status: 'آپلود فایل', progress: 8 },
  { id: 3, farmer: 'زهرا کاظمی', date: '۱۴۰۳/۰۷/۲۳', status: 'ایجاد پرونده', progress: 16 },
]

/* هشدارهای مزارع — دقیقاً عکس ۲ */
export const farmAlerts = [
  { id: 1, tone: 'gold', icon: TriangleAlert, title: 'خطر باد: آبیاری فردا شب', subtitle: 'احتمال باد در عصر شنبه' },
  { id: 2, tone: 'green', icon: Droplets, title: 'یادآور آبیاری فردا صبح', subtitle: 'زمین: گلکاری — قطعه شمالی' },
]

/* برنامه امروز */
export const todayPlan = {
  title: 'بازدید سعدی',
  farmer: 'سوگل اکبری',
  crops: 'ریحان معطر، گیاهان دارویی',
  checklist: ['آماده‌سازی ابزار فلزی', 'بررسی سیستم آبیاری', 'برداشت نمونه خاک'],
}

/* مشخصات مزرعه — کارت پایین عکس ۲ */
export const farmProfile = {
  carbon: 87,
  stats: [
    { id: 1, value: 21, label: 'بازدید' },
    { id: 2, value: 3, label: 'محصول' },
    { id: 3, value: 932, label: 'هکتار' },
  ],
}
