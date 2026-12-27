/*
  FilesScreen — «همه پرونده‌ها» (تب پرونده‌ها):
  GET /api/experts/me/requests با صفحه‌بندی سمت سرور (قبلی/بعدی)
  + فیلتر وضعیت سمت کلاینت روی statusCode + لینک تماس tel: در جزئیات بازشو.
*/
import { useEffect, useState } from 'react'
import FileCard from '../dashboard/FileCard.jsx'
import { Badge } from '../../components/ui'
import { data } from '../../lib/provider'
import { PAGE_SIZE_REQUESTS } from '../../lib/config'
import { fa } from '../../utils/format'

export default function FilesScreen() {
  const [pageNumber, setPageNumber] = useState(1)
  const [status, setStatus] = useState('all')
  const [state, setState] = useState({ loading: true, res: null, error: null })

  useEffect(() => {
    let alive = true
    setState((s) => ({ ...s, loading: true }))
    ;(async () => {
      try {
        const res = await data.myRequests(pageNumber, PAGE_SIZE_REQUESTS)
        if (alive) setState({ loading: false, res, error: null })
      } catch (error) {
        if (alive) setState({ loading: false, res: null, error })
      }
    })()
    return () => {
      alive = false
    }
  }, [pageNumber])

  if (state.loading && !state.res) return <div className="h-64 animate-pulse rounded-[22px] bg-gradient-to-l from-white to-white/40" />
  if (state.error) {
    return (
      <div className="mt-16 rounded-[22px] bg-white p-6 text-center shadow-soft ring-1 ring-black/[0.04]">
        <h2 className="text-sm font-black">دریافت پرونده‌ها ممکن نشد</h2>
        <p className="mt-2 text-xs text-muted">{state.error.message}</p>
      </div>
    )
  }

  const { items, totalCount, pageNumber: page, pageSize } = state.res
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))

  /* فیلتر وضعیت سمت کلاینت روی همین صفحه */
  const statuses = [...new Set(items.map((i) => i.statusCode))]
  const visible = items.filter((i) => status === 'all' || i.statusCode === status)

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-black">همه پرونده‌ها</h1>
        <Badge tone="green">{fa(totalCount)} پرونده</Badge>
      </div>
      <p className="mt-1 text-xs text-muted">پرونده‌هایی که فرتاک به شما تخصیص داده است.</p>

      {/* چیپ‌های فیلتر وضعیت */}
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
        <FilterChip active={status === 'all'} onClick={() => setStatus('all')}>همه</FilterChip>
        {statuses.map((code) => {
          const label = items.find((i) => i.statusCode === code)?.statusTitle ?? code
          return (
            <FilterChip key={code} active={status === code} onClick={() => setStatus(code)}>
              {label}
            </FilterChip>
          )
        })}
      </div>

      {visible.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted">پرونده‌ای با این وضعیت در این صفحه نیست.</p>
      ) : (
        <div className="mt-3 space-y-3">
          {visible.map((r) => (
            <FileCard key={r.id} request={r} actionLabel="جزئیات پرونده" />
          ))}
        </div>
      )}

      {/* صفحه‌بندی سمت سرور */}
      <div className="mt-5 flex items-center justify-between gap-3 rounded-[20px] bg-white px-3 py-2.5 shadow-soft ring-1 ring-black/[0.04]">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPageNumber((p) => p - 1)}
          className="rounded-xl bg-brand-100 px-4 py-2 text-xs font-bold text-brand-700 transition hover:bg-brand-200/60 disabled:opacity-40"
        >
          قبلی
        </button>
        <span className="text-xs font-bold text-muted">
          صفحه {fa(page)} از {fa(totalPages)}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => setPageNumber((p) => p + 1)}
          className="rounded-xl bg-brand-100 px-4 py-2 text-xs font-bold text-brand-700 transition hover:bg-brand-200/60 disabled:opacity-40"
        >
          بعدی
        </button>
      </div>
    </>
  )
}

function FilterChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
        active
          ? 'bg-brand-700 text-white shadow-[0_6px_16px_-8px_rgba(25,98,63,0.6)]'
          : 'bg-white text-muted ring-1 ring-black/[0.06] hover:text-ink'
      }`}
    >
      {children}
    </button>
  )
}
