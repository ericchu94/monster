import * as React from "react"

/**
 * Height in px of whatever (usually the virtual keyboard) is covering the
 * bottom of the layout viewport. On iOS the keyboard overlays the page without
 * resizing it, so fixed bottom elements must be lifted by this amount.
 *
 * iOS fires visualViewport events while the keyboard animates and may not fire
 * a final one once it has settled, so every change is re-measured after the
 * next frame and again after the animation (~300ms).
 */
export function useKeyboardInset(enabled: boolean = true) {
  const [inset, setInset] = React.useState(0)

  React.useEffect(() => {
    const vv = window.visualViewport
    if (!enabled || !vv) {
      setInset(0)
      return
    }

    const timers: number[] = []
    let frame = 0

    const measure = () => {
      const covered = window.innerHeight - (vv.height + vv.offsetTop)
      setInset(Math.max(0, Math.round(covered)))
    }

    const schedule = () => {
      measure()
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
      timers.push(window.setTimeout(measure, 150), window.setTimeout(measure, 400))
    }

    // The keyboard closes when the input loses focus: drop the drawer right
    // away instead of waiting for iOS to report the final viewport size.
    const onFocusOut = () => {
      setInset(0)
      schedule()
    }

    measure()
    vv.addEventListener("resize", schedule)
    vv.addEventListener("scroll", schedule)
    window.addEventListener("focusin", schedule)
    window.addEventListener("focusout", onFocusOut)
    return () => {
      vv.removeEventListener("resize", schedule)
      vv.removeEventListener("scroll", schedule)
      window.removeEventListener("focusin", schedule)
      window.removeEventListener("focusout", onFocusOut)
      cancelAnimationFrame(frame)
      timers.forEach(clearTimeout)
    }
  }, [enabled])

  return inset
}
