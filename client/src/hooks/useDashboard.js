
import {
  useCallback,
  useEffect,
  useState
} from 'react'

import {
  getDashboard
} from '../services/dashboard.service'

import {
  getErrorMessage
} from '../utils/getErrorMessage'

import {
  DASHBOARD_PERIODS
} from '../utils/dashboard'

export const useDashboard = () => {
  const [data, setData] = useState(null)

  const [days, setDays] = useState(7)

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState('')

  const [refreshKey, setRefreshKey] = useState(0)

  // ====================================================
  // CHANGE PERIOD
  // ====================================================

  const changePeriod = useCallback(value => {
    const period = Number(value)

    const isValid = DASHBOARD_PERIODS.some(
      item => item.value === period
    )

    if (!isValid) {
      return
    }

    setDays(period)
  }, [])

  // ====================================================
  // REFRESH DASHBOARD
  // ====================================================

  const refresh = useCallback(() => {
    setRefreshKey(previous => previous + 1)
  }, [])

  // ====================================================
  // FETCH DASHBOARD
  // ====================================================

  useEffect(() => {
    const controller = new AbortController()

    let active = true

    const loadDashboard = async () => {
      setLoading(true)

      setError('')

      try {
        const result = await getDashboard(
          {
            days,
            alertLimit: 8,
            movementLimit: 8
          },
          controller.signal
        )

        if (!active) {
          return
        }

        setData(result)
      } catch (requestError) {
        if (
          !active ||
          controller.signal.aborted ||
          requestError.code === 'ERR_CANCELED'
        ) {
          return
        }

        setError(
          getErrorMessage(
            requestError,
            'Unable to load dashboard analytics.'
          )
        )
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadDashboard()

    return () => {
      active = false

      controller.abort()
    }
  }, [days, refreshKey])

  // ====================================================
  // DERIVED STATE
  // ====================================================

  const initialLoading =
    loading && data === null

  const refreshing =
    loading && data !== null

  const displayedDays =
    data?.movements?.days ?? days

  return {
    data,

    days,

    displayedDays,

    loading,

    initialLoading,

    refreshing,

    error,

    changePeriod,

    refresh
  }
}
