import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ScrollLink from './ScrollLink.tsx'

describe('ScrollLink', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('scrolls to top when clicking a link to the current route', async () => {
    const user = userEvent.setup()
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})

    render(
      <MemoryRouter initialEntries={['/about']}>
        <ScrollLink to="/about">About BookTrail</ScrollLink>
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('link', { name: 'About BookTrail' }))
    expect(scrollSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  })

  it('scrolls to target on same pathname even when query string changes', async () => {
    const user = userEvent.setup()
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})

    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <ScrollLink to="/admin/dashboard?tab=catalog">Catalog</ScrollLink>
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('link', { name: 'Catalog' }))
    expect(scrollSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  })

  it('scrolls to hash or explicit element target when present', async () => {
    const user = userEvent.setup()
    const section = document.createElement('section')
    section.id = 'membership-info'
    const scrollIntoView = vi.fn()
    section.scrollIntoView = scrollIntoView
    document.body.appendChild(section)

    render(
      <MemoryRouter initialEntries={['/about']}>
        <ScrollLink to="/about#membership-info">Membership</ScrollLink>
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('link', { name: 'Membership' }))
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
  })

  it('skips manual scrolling for scrollTarget="none", cross-route navigation, and modified clicks', async () => {
    const user = userEvent.setup()
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})

    render(
      <MemoryRouter initialEntries={['/about']}>
        <ScrollLink to="/about" scrollTarget="none">
          Stay put
        </ScrollLink>
        <ScrollLink to="/books">Explore books</ScrollLink>
        <ScrollLink to="/about">Open new tab</ScrollLink>
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('link', { name: 'Stay put' }))
    await user.click(screen.getByRole('link', { name: 'Explore books' }))

    // Prevent jsdom's unimplemented navigation warning after ScrollLink handles the modified click.
    const preventDocumentNav = (event: MouseEvent) => event.preventDefault()
    document.addEventListener('click', preventDocumentNav)
    try {
      await user.keyboard('{Control>}')
      await user.click(screen.getByRole('link', { name: 'Open new tab' }))
      await user.keyboard('{/Control}')
    } finally {
      document.removeEventListener('click', preventDocumentNav)
    }

    expect(scrollSpy).not.toHaveBeenCalled()
  })
})
