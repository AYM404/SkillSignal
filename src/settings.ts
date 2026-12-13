import { useState, useEffect } from 'react'
export const viewOptions = new URLSearchParams()
export function useSetting<T extends string>(key: string, initial: T, allowed?: readonly T[]) {
  const [value, set] = useState<T>(() => {
    const v = new URLSearchParams(location.search).get(key) as T
    return v && (!allowed || allowed.includes(v)) ? v : initial
  })
  useEffect(() => {
    viewOptions.set(key, value)
    return () => {
      viewOptions.delete(key)
    }
  }, [key, value])
  return [value, set] as const
}
