import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Footer from './Footer.tsx'

const renderFooter = () =>
  render(
    <MemoryRouter>
      <Footer />
    </MemoryRouter>,
  )

describe('Footer', () => {
  afterEach(() => {
    vi.useRealTimers()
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
    expect(screen.getByRole('heading', { name: 'Opening Hours', level: 3 })).toBeInTheDocument()
    expect(days).toBeInTheDocument()
    expect(hours).toBeInTheDocument()
    expect(status).toBeInTheDocument()
    expect(hours.parentElement).toHaveClass('flex-col')
    expect(days.compareDocumentPosition(hours) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(hours.compareDocumentPosition(status) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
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

  it('centers the copyright notice', () => {
    renderFooter()

    const copyright = screen.getByText('© 2026 BookTrail')
    expect(copyright.parentElement).toHaveClass('text-center')
  })
})
