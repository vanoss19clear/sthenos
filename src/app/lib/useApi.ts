import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, api } from './api'

export function useApi<T>(path: string | null, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<ApiError | null>(null)
  const [loading, setLoading] = useState(Boolean(path))
  const [version, setVersion] = useState(0)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const reload = useCallback(() => setVersion((value) => value + 1), [])

  useEffect(() => {
    if (!path) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    api<T>(path)
      .then((result) => {
        if (mounted.current) {
          setData(result)
          setLoading(false)
        }
      })
      .catch((cause: unknown) => {
        if (mounted.current) {
          setError(cause instanceof ApiError ? cause : new ApiError('Something went wrong.', 500))
          setLoading(false)
        }
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, version, ...deps])

  return { data, error, loading, reload, setData }
}
