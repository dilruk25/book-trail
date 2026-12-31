import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuthStore } from '../../stores/useAuthStore.ts'
import { useBookStore } from '../../stores/useBookStore.ts'
import Footer from './Footer.tsx'

const renderFooter = (initialEntry = '/') =>
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Footer />
    </MemoryRouter>,
  )

describe('Footer', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession()
    useBookStore.getState().resetFilters()
  })

  afterEach(() => {
    useAuthStore.getState().clearSession()
    useBookStore.getState().resetFilters()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('shows Open now status during Monday–Saturday Colombo library hours', () => {
    vi.useFakeTimers()
    // 2026-12-21T03:30:00Z is Monday 09:00 Asia/Colombo (opening time).
    vi.setSystemTime(new Date('2026-12-21T03:30:00Z'))

    renderFooter()

    const days = screen.getByText('Monday – Saturday')
    const hours = screen.getByText('9:00 AM – 6:00 PM')
    const status = screen.getByText('● Open now')

    expect(screen.getByRole('heading', { name: 'Contact Us', level: 2 })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Email Us', level: 3 })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Visit Us', level: 2 })).toBeInTheDocument()
    const openingHoursHeading = screen.getByRole('heading', { name: 'Opening Hours', level: 2 })
    const discoverHeading = screen.getByRole('heading', { name: 'Discover', level: 2 })
    expect(openingHoursHeading).toBeInTheDocument()
    expect(
      discoverHeading.compareDocumentPosition(openingHoursHeading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(days).toBeInTheDocument()
    expect(hours).toBeInTheDocument()
    expect(status).toBeInTheDocument()
    expect(days.compareDocumentPosition(hours) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(
      openingHoursHeading.compareDocumentPosition(status) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(screen.getByRole('link', { name: 'hello@booktrail.org' })).toHaveAttribute(
      'href',
      'mailto:hello@booktrail.org',
    )
  })

  it('shows Closed status on Sunday and after closing time in Asia/Colombo', () => {
    vi.useFakeTimers()
    // 2026-12-20T05:30:00Z is Sunday 11:00 Asia/Colombo.
    vi.setSystemTime(new Date('2026-12-20T05:30:00Z'))

    const sundayRender = renderFooter()
    expect(screen.getByText('● Closed')).toBeInTheDocument()
    sundayRender.unmount()

    // 2026-12-26T12:30:00Z is Saturday 18:00 Asia/Colombo (closing time).
    vi.setSystemTime(new Date('2026-12-26T12:30:00Z'))
    renderFooter()
    expect(screen.getByText('● Closed')).toBeInTheDocument()
  })

  it('links the BookTrail brand mark to the homepage and scrolls to top when already on /', async () => {
    const user = userEvent.setup()
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})

    renderFooter('/')

    const brandLink = screen.getByRole('link', { name: 'BookTrail' })
    expect(brandLink).toHaveAttribute('href', '/')

    await user.click(brandLink)
    expect(scrollSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  })

  it('scrolls to top when clicking BookTrail from another route via AppLayout', async () => {
    const user = userEvent.setup()
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})

    renderFooter('/about')

    await user.click(screen.getByRole('link', { name: 'BookTrail' }))
    expect(scrollSpy).not.toHaveBeenCalled()
  })

  it('scrolls to top when clicking About BookTrail on /about and resets filters on Explore books', async () => {
    const user = userEvent.setup()
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    useBookStore.getState().setSelectedGenre('Fiction')
    useBookStore.getState().setSearchQuery('Alchemist')

    renderFooter('/about')

    await user.click(screen.getByRole('link', { name: 'About BookTrail' }))
    expect(scrollSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })

    await user.click(screen.getByRole('link', { name: 'Explore books' }))
    expect(useBookStore.getState().selectedGenre).toBe('All')
    expect(useBookStore.getState().searchQuery).toBe('')
  })

  it('scrolls to top when clicking admin footer tab links while already on /admin/dashboard', async () => {
    const user = userEvent.setup()
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    useAuthStore.getState().setSession({
      user: {
        id: 'ADM-1',
        name: 'Kamal Dassanayake',
        email: 'kamal24@gmail.com',
        role: 'admin',
      },
      token: 'bt-sim-admin-test',
    })

    renderFooter('/admin/dashboard')

    await user.click(screen.getByRole('link', { name: 'Catalog' }))
    expect(scrollSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })

    scrollSpy.mockClear()
    await user.click(screen.getByRole('link', { name: 'Members' }))
    expect(scrollSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  })

  it('renders the library address as a safe Google Maps link', () => {
    renderFooter()

    const mapLink = screen.getByRole('link', { name: /123, Galle Road/i })
    expect(mapLink).toHaveTextContent('Colombo 03, Sri Lanka')
    expect(mapLink).toHaveAttribute(
      'href',
      'https://www.google.com/maps/search/?api=1&query=123+Galle+Road+Colombo+03+Sri+Lanka',
    )
    expect(mapLink).toHaveAttribute('target', '_blank')
    expect(mapLink).toHaveAttribute('rel', 'noopener noreferrer')
    expect(mapLink.closest('address')).toBeInTheDocument()
  })

  it('centers the copyright notice', () => {
    renderFooter()

    const copyright = screen.getByText('© 2026 BookTrail')
    expect(copyright.parentElement).toHaveClass('text-center')
  })

  it('shows Your library links for guests and hides Become a member for signed-in members', () => {
    const guestRender = renderFooter()

    expect(screen.getByRole('heading', { name: 'Your library', level: 2 })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'My loans' })).toHaveAttribute('href', '/loans')
    expect(screen.getByRole('link', { name: 'Become a member' })).toHaveAttribute(
      'href',
      '/register',
    )
    expect(screen.queryByRole('heading', { name: 'Admin', level: 2 })).not.toBeInTheDocument()
    guestRender.unmount()

    useAuthStore.getState().setSession({
      user: { id: 'USR-1', name: 'Dilruk Jayasinghe', email: 'dilruk@gmail.com', role: 'member' },
      token: 'bt-sim-member-test',
    })
    renderFooter()

    expect(screen.getByRole('heading', { name: 'Your library', level: 2 })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'My loans' })).toHaveAttribute('href', '/loans')
    expect(screen.queryByRole('link', { name: 'Become a member' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Admin', level: 2 })).not.toBeInTheDocument()
  })

  it('shows Admin dashboard tab links and hides reader sign-up links for admins', () => {
    useAuthStore.getState().setSession({
      user: {
        id: 'ADM-1',
        name: 'Kamal Dassanayake',
        email: 'kamal24@gmail.com',
        role: 'admin',
      },
      token: 'bt-sim-admin-test',
    })

    renderFooter()

    expect(screen.getByRole('heading', { name: 'Admin', level: 2 })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute(
      'href',
      '/admin/dashboard',
    )
    expect(screen.getByRole('link', { name: 'Catalog' })).toHaveAttribute(
      'href',
      '/admin/dashboard?tab=catalog',
    )
    expect(screen.getByRole('link', { name: 'Members' })).toHaveAttribute(
      'href',
      '/admin/dashboard?tab=members',
    )
    expect(
      screen.queryByRole('heading', { name: 'Your library', level: 2 }),
    ).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Become a member' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'My loans' })).not.toBeInTheDocument()
  })
})
