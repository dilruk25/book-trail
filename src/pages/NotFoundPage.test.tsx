import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useThemeStore } from '../stores/useThemeStore.ts'
import NotFoundPage from './NotFoundPage.tsx'

const renderNotFoundPage = () =>
  render(
    <MemoryRouter initialEntries={['/missing']}>
      <Routes>
        <Route path="/" element={<h1>Home destination</h1>} />
        <Route path="/books" element={<h1>Explore destination</h1>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </MemoryRouter>,
  )

describe('NotFoundPage', () => {
  beforeEach(() => {
    localStorage.clear()
    useThemeStore.getState().setTheme('light')
  })

  afterEach(() => {
    localStorage.clear()
    useThemeStore.getState().setTheme('light')
  })

  it('renders clear 404 message and supports dark theme', () => {
    useThemeStore.getState().setTheme('dark')
    renderNotFoundPage()

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(screen.getByRole('heading', { name: '404 - Page Not Found' })).toBeInTheDocument()
    expect(
      screen.getByText('The page you are looking for does not exist or may have moved.'),
    ).toBeInTheDocument()
  })

  it('navigates to Home when clicking Back to home', async () => {
    const user = userEvent.setup()
    renderNotFoundPage()

    await user.click(screen.getByRole('link', { name: 'Back to home' }))

    expect(screen.getByRole('heading', { name: 'Home destination' })).toBeInTheDocument()
  })

  it('navigates to Explore books when clicking Explore books', async () => {
    const user = userEvent.setup()
    renderNotFoundPage()

    await user.click(screen.getByRole('link', { name: 'Explore books' }))

    expect(screen.getByRole('heading', { name: 'Explore destination' })).toBeInTheDocument()
  })
})
