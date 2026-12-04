// One shared, short-lived copy of a slow lookup, for crowds.
//
// When a room full of people scans a QR code at once, every page view used to
// ask Airtable for the show list (three requests each). Airtable allows about
// five requests a second, so a rush could get refused and blank the calendar.
//
// This keeps one copy per server for `freshMs`, lets simultaneous visitors
// share a single lookup, and if a refresh fails, keeps showing the last good
// copy for up to `staleMs` instead of an error.
export function createSharedCache({ load, freshMs, staleMs, isGood = (value) => Boolean(value?.ok), now = Date.now }) {
  if (typeof load !== 'function' || !(freshMs > 0) || !(staleMs >= freshMs)) throw new Error('invalid_cache_options')
  let good = null // { key, value, at }
  const pending = new Map() // key → promise

  function refresh(key) {
    if (pending.has(key)) return pending.get(key)
    const promise = (async () => {
      try {
        const value = await load(key)
        if (isGood(value)) good = { key, value, at: now() }
        return value
      } finally {
        pending.delete(key)
      }
    })()
    pending.set(key, promise)
    return promise
  }

  return async function get(key) {
    const started = now()
    if (good && good.key === key && started - good.at < freshMs) return good.value
    let value
    try {
      value = await refresh(key)
    } catch (error) {
      value = { error }
    }
    if (isGood(value)) return value
    if (good && good.key === key && started - good.at < staleMs) return good.value
    if (value?.error) throw value.error
    return value
  }
}
