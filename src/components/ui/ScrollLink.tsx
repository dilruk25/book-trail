import type { MouseEvent } from 'react'
import { Link, useLocation, useResolvedPath, type LinkProps } from 'react-router'
import { scrollToTarget, scrollToTop } from '../../services/scrollService.ts'

export type ScrollTarget = 'top' | 'none' | (string & {})

export interface ScrollLinkProps extends LinkProps {
  /** Scroll target when navigating on the current route or same pathname (`'top'`, `'none'`, or element ID). */
  scrollTarget?: ScrollTarget
  /** Preferred scroll behavior for same-route/same-pathname jumps (respects reduced motion). */
  scrollBehavior?: ScrollBehavior
}

const isModifiedEvent = (event: MouseEvent<HTMLAnchorElement>): boolean =>
  event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey

/**
 * Universal navigation link wrapping React Router `<Link>`.
 * Ensures consistent scrolling to top or `#hash` / element targets on same-route and `?query` clicks
 * while letting `AppLayout` handle cross-route scrolling after mount.
 */
const ScrollLink = ({
  to,
  scrollTarget,
  scrollBehavior = 'smooth',
  onClick,
  target,
  ...props
}: ScrollLinkProps) => {
  const location = useLocation()
  const resolved = useResolvedPath(to)

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)

    if (
      event.defaultPrevented ||
      target === '_blank' ||
      isModifiedEvent(event) ||
      scrollTarget === 'none'
    ) {
      return
    }

    const isSamePathname = location.pathname === resolved.pathname
    if (!isSamePathname) {
      return
    }

    const resolvedTarget = scrollTarget ?? (resolved.hash ? resolved.hash.replace(/^#/, '') : 'top')

    if (resolvedTarget === 'top') {
      scrollToTop(scrollBehavior)
      return
    }

    const scrolled = scrollToTarget(resolvedTarget, scrollBehavior)
    if (
      !scrolled &&
      typeof window !== 'undefined' &&
      typeof window.requestAnimationFrame === 'function'
    ) {
      window.requestAnimationFrame(() => {
        scrollToTarget(resolvedTarget, scrollBehavior)
      })
    }
  }

  return <Link to={to} target={target} onClick={handleClick} {...props} />
}

export default ScrollLink
