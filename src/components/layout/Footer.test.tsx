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

    expect(screen.getByText('● Open now')).toBeInTheDocument()
    expect(screen.getByText('Open Mon–Sat, 9:00 am – 6:00 pm')).toBeInTheDocument()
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
