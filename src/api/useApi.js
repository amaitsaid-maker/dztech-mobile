import { useCallback, useEffect, useState } from 'react'

// Runs `fetcher` whenever `deps` change and tracks loading / error / refresh state.
// `loading` is derived (result key !== current key), so a new request shows the
// spinner immediately; late responses from outdated requests are ignored.
export function useApi(fetcher, deps) {
  const [tick, setTick] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const [result, setResult] = useState({ key: null, data: undefined, error: null })
  const key = `${JSON.stringify(deps)}#${tick}`

  useEffect(() => {
    let cancelled = false
    fetcher()
      .then(data => { if (!cancelled) setResult({ key, data, error: null }) })
      .catch(error => { if (!cancelled) setResult({ key, data: undefined, error }) })
      .finally(() => { if (!cancelled) setRefreshing(false) })
    return () => { cancelled = true }
    // `key` already encodes deps + tick
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const reload = useCallback(() => setTick(t => t + 1), [])
  const refresh = useCallback(() => { setRefreshing(true); setTick(t => t + 1) }, [])

  return {
    data: result.data,
    error: result.error,
    loading: result.key !== key && !refreshing,
    refreshing,
    reload,
    refresh
  }
}
