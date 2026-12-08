import * as React from "react"

// Keeps the screen awake while the calling component is mounted.
// The browser releases the lock whenever the page is hidden, so re-acquire on visibility change.
export function useWakeLock(enabled = true) {
  React.useEffect(() => {
    if (!enabled || !("wakeLock" in navigator)) return

    let sentinel: WakeLockSentinel | null = null
    let cancelled = false

    const acquire = async () => {
      if (document.visibilityState !== "visible" || (sentinel && !sentinel.released)) return
      try {
        const lock = await navigator.wakeLock.request("screen")
        if (cancelled) {
          lock.release()
        } else {
          sentinel = lock
        }
      } catch (err) {
        console.warn("Wake lock request failed", err)
      }
    }

    acquire()
    document.addEventListener("visibilitychange", acquire)
    return () => {
      cancelled = true
      document.removeEventListener("visibilitychange", acquire)
      sentinel?.release()
    }
  }, [enabled])
}
