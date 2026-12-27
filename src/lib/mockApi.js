/*
  دیتای mock — دقیقاً با همان شکلِ پاسخ بک‌اند (camelCase، id به‌صورت رشته).
  با باز کردن /?empty حالت خالی هم قابل تست/پرزنت است.
*/

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const isMockEmpty = () => new URLSearchParams(window.location.search).has('empty')

const now = Date.now()
const minutes = (n) => new Date(now - n * 60_000).toISOString()
const days = (n) => new Date(now - n * 24 * 60 * 60_000).toISOString()
const daysAhead = (n) => new Date(now + n * 24 * 60 * 60_000).toISOString()

/* GET /api/experts/me/requests — شکل آیتم دقیقاً مثل بک‌اند */
const REQUESTS = [
  {
    id: '9007199254741001',
    trackingCode: 'FT-1403-0286',
    statusLookupId: '101',
    statusCode: 'assigned',
    statusTitle: 'نیازمند بررسی',
    farmerFullName: 'محمد رضایی',
    farmerMobile: '09151234567',
    totalAreaHectares: 15,
    wheatAreaHectares: 12,
    landAddress: 'مردود، قرس',
    needTitles: ['آفات و بیماری‌های گیاهی', 'کود و نهاده'],
    createdAtUtc: minutes(400),
    assignedAtUtc: minutes(180),
  },
  {
    id: '9007199254741002',
    trackingCode: 'FT-1403-0291',
    statusLookupId: '102',
    statusCode: 'visit_scheduled',
    statusTitle: 'بازدید پیش رو',
    farmerFullName: 'علی اکبری',
    farmerMobile: '09152345678',
    totalAreaHectares: 80,
    wheatAreaHectares: 60,
    landAddress: 'آقدره، قرس',
    needTitles: ['نهاده و کود', 'برنامه آبیاری'],
    createdAtUtc: days(2),
    assignedAtUtc: days(1),
  },
  {
    id: '9007199254741003',
    trackingCode: 'FT-1403-0274',
    statusLookupId: '103',
    statusCode: 'reporting',
    statusTitle: 'تکمیل گزارش',
    farmerFullName: 'رضا نادری',
    farmerMobile: '09153456789',
    totalAreaHectares: 160,
    wheatAreaHectares: 130,
    landAddress: 'آباده، قرس',
    needTitles: ['سم و آفت‌کش'],
    createdAtUtc: days(6),
    assignedAtUtc: days(5),
  },
]

/*
  فیلدهای اختصاصی جزئیات پرونده — این‌ها فقط از GET /api/experts/me/requests/{id}
  می‌آیند (نیازمندی بک‌اند). مهم: nextVisitAtUtc همه null است؛ زمان بازدید فقط
  بعد از ثبت توسط کارشناس مقدار می‌گیرد.
*/
const DETAILS = {
  '9007199254741001': {
    farmerNationalId: '0923456789',
    cropTitle: 'گندم آبی',
    plantedAtUtc: days(40),
    latitude: 37.421,
    longitude: 58.771,
    photoUrls: [],
  },
  '9007199254741002': {
    farmerNationalId: '0923456790',
    cropTitle: 'گندم دیم',
    plantedAtUtc: days(52),
    latitude: 37.2845,
    longitude: 59.0812,
    photoUrls: [],
  },
  '9007199254741003': {
    farmerNationalId: '0923456791',
    cropTitle: 'گندم آبی',
    plantedAtUtc: days(60),
    latitude: 37.105,
    longitude: 58.442,
    photoUrls: [],
  },
}

/* GET /api/notifications/my — شکل آیتم دقیقاً مثل بک‌اند */
const NOTIFICATIONS = [
  {
    id: '8007199254742001',
    typeLookupId: '51',
    typeCode: 'supply_request_assigned',
    typeTitle: 'تخصیص درخواست نهاده',
    title: 'تخصیص پرونده جدید',
    body: 'پرونده FT-1403-0286 (محمد رضایی) به شما تخصیص یافت؛ برای بررسی وارد بخش پرونده‌ها شوید.',
    relatedEntityType: 'SupplyRequest',
    relatedEntityId: '9007199254741001',
    isRead: false,
    readAtUtc: null,
    createdAtUtc: minutes(35),
  },
  {
    id: '8007199254742002',
    typeLookupId: '51',
    typeCode: 'supply_request_assigned',
    typeTitle: 'تخصیص درخواست نهاده',
    title: 'تخصیص پرونده جدید',
    body: 'پرونده FT-1403-0274 (رضا نادری) به شما تخصیص یافت.',
    relatedEntityType: 'SupplyRequest',
    relatedEntityId: '9007199254741003',
    isRead: true,
    readAtUtc: days(4),
    createdAtUtc: days(5),
  },
]

export const mockApi = {
  async myRequests(pageNumber = 1, pageSize = 10) {
    await sleep(400) /* تأخیر کوچک تا حس واقعیِ شبکه باشد */
    const empty = isMockEmpty()
    const source = empty ? [] : REQUESTS
    const items = source.slice((pageNumber - 1) * pageSize, pageNumber * pageSize)
    return { totalCount: source.length, pageNumber, pageSize, items }
  },

  async notifications(pageNumber = 1, pageSize = 20) {
    await sleep(350)
    /* در حالت خالی، اعلان تخصیص هم منطقی نیست که وجود داشته باشد */
    const items = isMockEmpty() ? [] : NOTIFICATIONS.slice((pageNumber - 1) * pageSize, pageNumber * pageSize)
    return { totalCount: isMockEmpty() ? 0 : NOTIFICATIONS.length, pageNumber, pageSize, items }
  },

  /* GET /api/experts/me/requests/{id} */
  async fileDetail(id) {
    await sleep(300)
    if (isMockEmpty()) throw new Error('پرونده پیدا نشد')
    const base = REQUESTS.find((r) => String(r.id) === String(id))
    if (!base) throw new Error('پرونده پیدا نشد')
    return {
      ...base,
      ...(DETAILS[String(base.id)] ?? {}),
      nextVisitAtUtc: base.nextVisitAtUtc ?? null,
    }
  },

  /*
    POST /api/experts/me/requests/{id}/visits — جریان دو فازی مثل UI واقعی:
    - چک‌لیست خالی (فاز زمان‌بندی، قبل از بازدید مزرعه) → وضعیت «بازدید پیش رو»
      و nextVisitAtUtc از زمان انتخابی پر می‌شود؛ داشبورد دکمه «چک‌لیست بازدید» می‌دهد.
    - چک‌لیست کامل (فاز گزارش میدانی) → وضعیت «تکمیل گزارش».
    پیام «توضیح مختصر» هم روی پرونده ذخیره می‌شود و وضعیت تأیید کشاورز/ایجنت
    «در انتظار تأیید» می‌ماند تا پاسخ آن‌ها (تأیید یا درخواست تغییر زمان) برسد.
    با شناسهٔ ناموجود هم خطا نمی‌دهیم — خروجی با همان شناسه ساخته می‌شود.
  */
  async createVisit(requestId, payload = {}) {
    await sleep(600)
    const base = REQUESTS.find((r) => String(r.id) === String(requestId))
    const reportCompleted = Array.isArray(payload.checklistItems) && payload.checklistItems.length > 0
    if (base) {
      base.statusCode = reportCompleted ? 'reporting' : 'visit_scheduled'
      base.statusTitle = reportCompleted ? 'تکمیل گزارش' : 'بازدید پیش رو'
      base.nextVisitAtUtc = payload.scheduledAtUtc ?? base.nextVisitAtUtc ?? null
      base.farmerApprovalStatus = 'pending'
      base.farmerApprovalNote = payload.farmerNotice ?? null
    }
    return {
      id: '7107199254749001',
      requestId: base?.id ?? String(requestId),
      trackingCode: base?.trackingCode ?? payload.trackingCode ?? null,
      statusCode: base?.statusCode ?? (reportCompleted ? 'reporting' : 'visit_scheduled'),
      statusTitle: base?.statusTitle ?? (reportCompleted ? 'تکمیل گزارش' : 'بازدید پیش رو'),
      scheduledAtUtc: payload.scheduledAtUtc ?? base?.nextVisitAtUtc ?? null,
      farmerNotice: payload.farmerNotice ?? null,
      approvals: [
        { role: 'farmer', roleTitle: 'کشاورز', status: 'pending', statusTitle: 'در انتظار تأیید' },
        { role: 'agent', roleTitle: 'ایجنت کشاورز', status: 'pending', statusTitle: 'در انتظار تأیید' },
      ],
      reportCompleted,
      submittedAtUtc: new Date().toISOString(),
      persisted: false, /* در mock چیزی سمت سرور ذخیره نمی‌شود */
    }
  },
}
