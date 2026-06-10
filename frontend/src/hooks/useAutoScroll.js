import { useEffect, useRef, useCallback } from 'react'

/**
 * useAutoScroll — scrolls a container to the bottom when dependencies change.
 *
 * Respects user scroll position: if the user has scrolled up to read earlier
 * messages, we don't force-scroll. Only auto-scrolls when the user is already
 * near the bottom.
 */
export function useAutoScroll(deps = []) {
  const containerRef = useRef(null)
  const shouldAutoScroll = useRef(true)

  const handleScroll = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    // Consider "near bottom" if within 150px of the bottom
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 150
    shouldAutoScroll.current = atBottom
  }, [])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    el.addEventListener('scroll', handleScroll)
    return () => el.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  useEffect(() => {
    if (shouldAutoScroll.current && containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: 'smooth',
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return containerRef
}
