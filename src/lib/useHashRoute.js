/*
  تابع کوچک مسیریابی با hash — بدون نصب کتابخانه.
  route مثل '/dashboard' یا '/files'؛ در نوار آدرس به‌صورت #/files دیده می‌شود.
*/
import { useEffect, useState } from 'react'

const current = () => {
  const hash = window.location.hash.slice(1) /* '#/files' -> '/files' */
  return hash || '/dashboard'
}

export function useHashRoute() {
  const [route, setRoute] = useState(current)

  useEffect(() => {
    const onChange = () => setRoute(current())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const navigate = (next) => {
    window.location.hash = next
  }

  return [route, navigate]
}
