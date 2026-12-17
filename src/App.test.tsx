import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.tsx'
import * as bookService from './services/bookService.ts'
import { useBookStore } from './stores/useBookStore.ts'
import { useThemeStore } from './stores/useThemeStore.ts'

const renderAtRoute = (initialPath: string) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialPath]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('App routing', () => {
  beforeEach(() => {
    localStorage.clear()
    useBookStore.getState().resetFilters()
    useThemeStore.getState().setTheme('light')
  })

  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
    useBookStore.getState().resetFilters()
    useThemeStore.getState().setTheme('light')
  })

  it('should render HomePage when navigating to root path', () => {
    renderAtRoute('/')

    expect(
      screen.getByRole('heading', { name: /good books\.\s*great company\./i }),
    ).toBeInTheDocument()
  })

  it('should render BookListPage with layout chrome when navigating to /books', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue([])

    renderAtRoute('/books')

    expect(
      await screen.findByRole('heading', { name: 'Find your next great read.' }),
    ).toBeInTheDocument()

    const nav = screen.getByRole('navigation', { name: 'Main navigation' })
    expect(within(nav).getByRole('link', { name: 'Explore books' })).toBeInTheDocument()

    const footer = screen.getByRole('contentinfo')
    expect(within(footer).getByText('BookTrail')).toBeInTheDocument()
    expect(
      within(footer).getByText('Stories worth sharing. A community worth joining.'),
    ).toBeInTheDocument()
  })

  it('should render NotFoundPage when navigating to an unknown route', () => {
    renderAtRoute('/unknown-page')

    expect(screen.getByRole('heading', { name: '404 - Page Not Found' })).toBeInTheDocument()
  })

  it('should render BookDetailsPage at /books/:id and navigate back to /books', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => [
        {
          id: 'BK-001',
          title: 'Atomic Habits',
          author: 'James Clear',
          genre: 'Self-help',
          description: 'A practical guide to building good habits.',
          publishedYear: 2018,
          totalCopies: 5,
          availableCopies: 3,
          rating: 4.8,
        },
      ],
    } as Response)

    renderAtRoute('/books/BK-001')

    expect(await screen.findByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Back to explore' }))

    expect(
      await screen.findByRole('heading', { name: 'Find your next great read.' }),
    ).toBeInTheDocument()
  })

  it('should toggle the mobile navigation menu from the hamburger button', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue([])
    const user = userEvent.setup()

    renderAtRoute('/')

    const menuButton = screen.getByRole('button', { name: 'Toggle navigation menu' })
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('navigation', { name: 'Mobile navigation' })).not.toBeInTheDocument()

    await user.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    const mobileNav = screen.getByRole('navigation', { name: 'Mobile navigation' })
    expect(within(mobileNav).getByRole('link', { name: 'Explore books' })).toBeInTheDocument()

    await user.click(within(mobileNav).getByRole('link', { name: 'Explore books' }))
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('navigation', { name: 'Mobile navigation' })).not.toBeInTheDocument()
  })
})
