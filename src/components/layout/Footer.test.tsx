import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Footer from './Footer.tsx'

const renderFooter = (initialEntry = '/') =>
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Footer />
    </MemoryRouter>,
  )

describe('Footer', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('shows Open now status during Monday–Saturday library hours', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 21, 10, 30))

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

  it('shows Closed status on Sunday and after closing time', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 20, 11, 0))

    const sundayRender = renderFooter()
    expect(screen.getByText('● Closed')).toBeInTheDocument()
    sundayRender.unmount()

    vi.setSystemTime(new Date(2026, 11, 26, 18, 0))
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

  it('scrolls to top when clicking BookTrail from another route', async () => {
    const user = userEvent.setup()
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})

    renderFooter('/about')

    await user.click(screen.getByRole('link', { name: 'BookTrail' }))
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
})
