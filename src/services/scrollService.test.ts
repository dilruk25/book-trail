import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  getPreferredScrollBehavior,
  scrollToLocation,
  scrollToTarget,
  scrollToTop,
} from './scrollService.ts'

describe('scrollService', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('uses auto behavior when prefers-reduced-motion matches', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation((query: string) => ({
        matches: query.includes('prefers-reduced-motion'),
      })),
    )

    expect(getPreferredScrollBehavior('smooth')).toBe('auto')
    expect(getPreferredScrollBehavior('auto')).toBe('auto')

    vi.unstubAllGlobals()
  })

  it('scrolls window to top using preferred behavior', () => {
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})

    scrollToTop('smooth')
    expect(scrollSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })

    scrollToTop('auto')
    expect(scrollSpy).toHaveBeenCalledWith({ top: 0, behavior: 'auto' })
  })

  it('scrolls to a target element with or without leading # and returns false when missing', () => {
    const section = document.createElement('section')
    section.id = 'catalog-top'
    const scrollIntoView = vi.fn()
    section.scrollIntoView = scrollIntoView
    document.body.appendChild(section)

    expect(scrollToTarget('#catalog-top', 'smooth')).toBe(true)
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })

    expect(scrollToTarget('catalog-top', 'auto')).toBe(true)
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' })

    expect(scrollToTarget('#missing-section')).toBe(false)
    expect(scrollToTarget('')).toBe(false)
    expect(scrollToTarget(null)).toBe(false)
  })

  it('scrolls to hash when present and falls back to top when absent', () => {
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const section = document.createElement('div')
    section.id = 'details'
    const scrollIntoView = vi.fn()
    section.scrollIntoView = scrollIntoView
    document.body.appendChild(section)

    expect(scrollToLocation({ hash: '#details' }, 'smooth')).toBe(true)
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
    expect(scrollSpy).not.toHaveBeenCalled()

    expect(scrollToLocation({ hash: '' }, 'auto')).toBe(true)
    expect(scrollSpy).toHaveBeenCalledWith({ top: 0, behavior: 'auto' })
  })
})
