/** Returns `'auto'` when the user prefers reduced motion, otherwise the requested behavior. */
export const getPreferredScrollBehavior = (
  preferred: ScrollBehavior = 'smooth',
): ScrollBehavior => {
  if (preferred === 'auto') {
    return 'auto'
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    return 'auto'
  }
  return preferred
}

/** Scrolls the window to the top while respecting reduced-motion preferences. */
export const scrollToTop = (behavior: ScrollBehavior = 'smooth'): void => {
  if (typeof window === 'undefined') {
    return
  }
  window.scrollTo({
    top: 0,
    behavior: getPreferredScrollBehavior(behavior),
  })
}

/**
 * Scrolls to an element matching `target` (element ID or `#hash`).
 * Returns `true` when the element was found and scrolled into view.
 */
export const scrollToTarget = (
  target: string | null | undefined,
  behavior: ScrollBehavior = 'smooth',
): boolean => {
  if (typeof document === 'undefined' || !target) {
    return false
  }
  const normalizedId = target.trim().replace(/^#/, '')
  if (normalizedId === '') {
    return false
  }
  const element = document.getElementById(normalizedId)
  if (!element) {
    return false
  }
  element.scrollIntoView({
    behavior: getPreferredScrollBehavior(behavior),
    block: 'start',
  })
  return true
}

/** Scrolls to `hash` if present and mounted, otherwise scrolls to the top of the page. */
export const scrollToLocation = (
  { hash }: { hash?: string },
  behavior: ScrollBehavior = 'auto',
): boolean => {
  if (hash && hash.trim() !== '') {
    return scrollToTarget(hash, behavior)
  }
  scrollToTop(behavior)
  return true
}
