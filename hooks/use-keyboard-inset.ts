import * as React from "react"

/**
 * Height in px of whatever (usually the virtual keyboard) is covering the
 * bottom of the layout viewport. On iOS the keyboard overlays the page without
 * resizing it, so fixed bottom elements must be lifted by this amount.
 */
export function useKeyboardInset(enabled: boolean = true) {
  const [inset, setInset] = React.useState(0)

  React.useEffect(() => {
    const vv = window.visualViewport
    if (!enabled || !vv) {
      setInset(0)
      return
    }

    const update = () => {
      const covered = window.innerHeight - (vv.height + vv.offsetTop)
      setInset(Math.max(0, Math.round(covered)))
    }

    update()
    vv.addEventListener("resize", update)
    vv.addEventListener("scroll", update)
    return () => {
      vv.removeEventListener("resize", update)
      vv.removeEventListener("scroll", update)
    }
  }, [enabled])

  return inset
}
