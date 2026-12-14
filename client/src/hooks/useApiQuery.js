
import {
  useState,
  useEffect,
  useCallback
} from 'react'

const useApiQuery = (
  queryFn,
  enabled = true
) => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState(null)
  const [version, setVersion] = useState(0)

  const refetch = useCallback(() => {
    setVersion((previous) => previous + 1)
  }, [])

  useEffect(() => {
    if (!enabled) return

    const controller = new AbortController()

    let active = true

    const loadData = async () => {
      setLoading(true)
      setError(null)

      try {
        const result = await queryFn(
          controller.signal
        )

        if (active) {
          setData(result)
        }
      } catch (error) {
        if (
          !active ||
          controller.signal.aborted ||
          error.code === 'ERR_CANCELED'
        ) {
          return
        }

        setError(error)
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadData()

    return () => {
      active = false
      controller.abort()
    }
  }, [queryFn, enabled, version])

  return {
    data: enabled ? data : null,
    loading: enabled && loading,
    error: enabled ? error : null,
    refetch
  }
}

export default useApiQuery
