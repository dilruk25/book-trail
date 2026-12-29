import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.tsx'
import ScrollLink from './components/ui/ScrollLink.tsx'
import { memberQueryKeys } from './hooks/useMembersQuery.ts'
import { resetSimulatedAuthAccounts } from './services/authService.ts'
import * as bookService from './services/bookService.ts'
import { resetSimulatedMemberState } from './services/memberService.ts'
import { useAuthStore } from './stores/useAuthStore.ts'
import { useBookStore } from './stores/useBookStore.ts'
import { useLoanStore } from './stores/useLoanStore.ts'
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
    resetSimulatedAuthAccounts()
    bookService.resetSimulatedBookMutations()
    resetSimulatedMemberState()
    useAuthStore.getState().clearSession()
    useLoanStore.getState().resetLoans()
    useBookStore.getState().resetFilters()
    useThemeStore.getState().setTheme('light')
  })

  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
    resetSimulatedAuthAccounts()
    bookService.resetSimulatedBookMutations()
    resetSimulatedMemberState()
    useAuthStore.getState().clearSession()
    useLoanStore.getState().resetLoans()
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
    expect(within(footer).getByText('Good books. Great company.')).toBeInTheDocument()
    expect(within(footer).getByRole('link', { name: 'hello@booktrail.org' })).toHaveAttribute(
      'href',
      'mailto:hello@booktrail.org',
    )
    expect(within(footer).getByText('© 2026 BookTrail')).toBeInTheDocument()
    expect(within(footer).queryByText('Privacy policy')).not.toBeInTheDocument()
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

  it('redirects unauthenticated users from /admin/dashboard to /login and preserves destination for admin login', async () => {
    const user = userEvent.setup()

    renderAtRoute('/admin/dashboard')

    expect(await screen.findByRole('heading', { name: 'Welcome back.' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Dashboard' })).not.toBeInTheDocument()

    await user.type(screen.getByLabelText(/email address/i), 'kamal24@gmail.com')
    await user.type(screen.getByLabelText(/^password/i), 'Admin123!')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
    expect(within(screen.getByRole('main')).getByText(/Kamal Dassanayake/)).toBeInTheDocument()
  })

  it('blocks non-admin members from accessing /admin/dashboard', async () => {
    useAuthStore.getState().setSession({
      user: { id: 'USR-1', name: 'Dilruk Jayasinghe', email: 'dilruk@gmail.com', role: 'member' },
      token: 'bt-sim-member-test',
    })

    renderAtRoute('/admin/dashboard')

    expect(
      await screen.findByRole('heading', { name: /good books\.\s*great company\./i }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Dashboard' })).not.toBeInTheDocument()
  })

  it('redirects already-authenticated users away from /login and /register', async () => {
    useAuthStore.getState().setSession({
      user: { id: 'USR-1', name: 'Dilruk Jayasinghe', email: 'dilruk@gmail.com', role: 'member' },
      token: 'bt-sim-member-test',
    })

    renderAtRoute('/login')
    expect(
      await screen.findByRole('heading', { name: /good books\.\s*great company\./i }),
    ).toBeInTheDocument()

    renderAtRoute('/register')
    expect(
      (await screen.findAllByRole('heading', { name: /good books\.\s*great company\./i })).length,
    ).toBeGreaterThan(0)
  })

  it('redirects away when navigating from /login to /register after session becomes active', async () => {
    const user = userEvent.setup()

    renderAtRoute('/login')
    expect(await screen.findByRole('heading', { name: 'Welcome back.' })).toBeInTheDocument()

    act(() => {
      useAuthStore.getState().setSession({
        user: { id: 'USR-1', name: 'Dilruk Jayasinghe', email: 'dilruk@gmail.com', role: 'member' },
        token: 'bt-sim-member-test',
      })
    })

    await user.click(
      within(screen.getByRole('main')).getByRole('link', { name: 'Join the library' }),
    )

    expect(
      await screen.findByRole('heading', { name: /good books\.\s*great company\./i }),
    ).toBeInTheDocument()
  })

  it('renders Guest vs Member/Admin Navbar variations including mobile drawer, dark mode, and logout', async () => {
    const user = userEvent.setup()

    renderAtRoute('/')

    expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Join the library' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Log out' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Toggle dark mode' }))
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')

    await user.click(screen.getByRole('link', { name: 'Log in' }))
    await user.type(screen.getByLabelText(/email address/i), 'dilruk@gmail.com')
    await user.type(screen.getByLabelText(/^password/i), 'Reader123!')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument()
    })

    expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument()
    expect(screen.getByText('Dilruk Jayasinghe')).toBeInTheDocument()
    const mainNav = screen.getByRole('navigation', { name: 'Main navigation' })
    expect(within(mainNav).queryByRole('link', { name: 'Dashboard' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Toggle navigation menu' }))
    const mobileMenu = document.getElementById('mobile-nav-menu')
    expect(mobileMenu).not.toBeNull()
    expect(within(mobileMenu!).getByText('dilruk@gmail.com')).toBeInTheDocument()
    expect(within(mobileMenu!).getByRole('button', { name: 'Log out' })).toBeInTheDocument()

    await user.click(within(mobileMenu!).getByRole('button', { name: 'Log out' }))
    const cancelLogoutDialog = screen.getByRole('dialog', { name: 'Log out?' })
    await user.click(within(cancelLogoutDialog).getByRole('button', { name: 'Cancel' }))
    expect(useAuthStore.getState().user).not.toBeNull()

    await user.click(screen.getByRole('button', { name: 'Log out' }))
    const confirmLogoutDialog = screen.getByRole('dialog', { name: 'Log out?' })
    await user.click(within(confirmLogoutDialog).getByRole('button', { name: 'Log out' }))

    expect(useAuthStore.getState().user).toBeNull()
    expect(useAuthStore.getState().token).toBeNull()
    expect(useThemeStore.getState().theme).toBe('dark')
    expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument()
  })

  it('returns a guest who clicks Log in to borrow back to the BookDetailsPage after login', async () => {
    const user = userEvent.setup()
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue([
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
    ])

    renderAtRoute('/books/BK-001')

    expect(await screen.findByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Borrow this book →' }))

    const notice = screen.getByRole('status', { name: 'Member sign-in required' })
    await user.click(within(notice).getByRole('link', { name: 'Log in to borrow' }))

    expect(await screen.findByRole('heading', { name: 'Welcome back.' })).toBeInTheDocument()

    await user.type(screen.getByLabelText(/email address/i), 'dilruk@gmail.com')
    await user.type(screen.getByLabelText(/^password/i), 'Reader123!')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
    expect(
      screen.getByText('You can borrow 3 more books. Your next chapter is ready.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Borrow this book →' })).toBeEnabled()
  })

  it('shows Dashboard link second after Home for admins and redirects away from /admin/dashboard on logout', async () => {
    const user = userEvent.setup()
    useAuthStore.getState().setSession({
      user: {
        id: 'ADM-1',
        name: 'Kamal Dassanayake',
        email: 'kamal24@gmail.com',
        role: 'admin',
      },
      token: 'bt-sim-admin-test',
    })

    renderAtRoute('/admin/dashboard')

    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
    const mainNav = screen.getByRole('navigation', { name: 'Main navigation' })
    expect(
      within(mainNav)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Home', 'Dashboard', 'Explore books', 'My loans', 'About'])
    expect(within(mainNav).getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'href',
      '/admin/dashboard',
    )

    await user.click(screen.getByRole('button', { name: 'Toggle navigation menu' }))
    const mobileMenu = document.getElementById('mobile-nav-menu')
    expect(mobileMenu).not.toBeNull()
    expect(within(mobileMenu!).getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'href',
      '/admin/dashboard',
    )
    expect(within(mobileMenu!).getByText('Admin')).toBeInTheDocument()

    await user.click(within(mobileMenu!).getByRole('button', { name: 'Log out' }))
    const logoutDialog = screen.getByRole('dialog', { name: 'Log out?' })
    expect(useAuthStore.getState().user).not.toBeNull()
    await user.click(within(logoutDialog).getByRole('button', { name: 'Log out' }))

    expect(useAuthStore.getState().user).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Dashboard' })).not.toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Welcome back.' })).toBeInTheDocument()
    expect(within(mainNav).queryByRole('link', { name: 'Dashboard' })).not.toBeInTheDocument()
  })

  it('syncs admin book create, edit, and delete immediately across /books and /books/:id', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      if (url.includes('members.json')) {
        return {
          ok: true,
          json: async () => [
            {
              id: 'ADM-1',
              name: 'Kamal Dassanayake',
              email: 'kamal24@gmail.com',
              role: 'admin',
              joinedAt: '2026-01-10T09:00:00.000Z',
              status: 'active',
            },
          ],
        } as Response
      }
      return {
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
      } as Response
    })

    useAuthStore.getState().setSession({
      user: {
        id: 'ADM-1',
        name: 'Kamal Dassanayake',
        email: 'kamal24@gmail.com',
        role: 'admin',
      },
      token: 'bt-sim-admin-test',
    })

    renderAtRoute('/admin/dashboard')
    await user.click(screen.getByRole('tab', { name: 'Catalog' }))
    await screen.findByRole('link', { name: 'Atomic Habits' })

    // Create a new book
    await user.click(screen.getByRole('button', { name: '+ Add book' }))
    await user.type(screen.getByLabelText(/^title/i), 'Piranesi')
    await user.type(screen.getByLabelText(/^author/i), 'Susanna Clarke')
    await user.type(screen.getByLabelText(/^genre/i), 'Fantasy')
    await user.type(screen.getByLabelText(/published year/i), '2020')
    await user.type(screen.getByLabelText(/description/i), 'A labyrinth of infinite halls.')
    await user.click(screen.getByRole('button', { name: 'Add book' }))
    await screen.findByText('Book added to catalog.')

    // Verify it appears in /books and /books/BK-002
    await user.click(screen.getByRole('link', { name: 'View catalog' }))
    expect(await screen.findByRole('heading', { name: 'Piranesi' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: /Piranesi/i }))
    expect(await screen.findByRole('heading', { name: 'Piranesi' })).toBeInTheDocument()
    expect(screen.getByText('A labyrinth of infinite halls.')).toBeInTheDocument()

    // Return to Dashboard, edit Piranesi, verify on /books
    const mainNav = screen.getByRole('navigation', { name: 'Main navigation' })
    await user.click(within(mainNav).getByRole('link', { name: 'Dashboard' }))
    await user.click(screen.getByRole('tab', { name: 'Catalog' }))
    await user.click(await screen.findByRole('button', { name: 'Edit Piranesi' }))
    const titleInput = screen.getByLabelText(/^title/i)
    await user.clear(titleInput)
    await user.type(titleInput, 'Piranesi (Illustrated)')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    await screen.findByText('Book details updated.')

    await user.click(screen.getByRole('link', { name: 'View catalog' }))
    expect(
      await screen.findByRole('heading', { name: 'Piranesi (Illustrated)' }),
    ).toBeInTheDocument()

    // Delete it and confirm it is gone from /books
    await user.click(within(mainNav).getByRole('link', { name: 'Dashboard' }))
    await user.click(screen.getByRole('tab', { name: 'Catalog' }))
    await user.click(await screen.findByRole('button', { name: 'Delete Piranesi (Illustrated)' }))
    const dialog = screen.getByRole('dialog', { name: 'Remove book from catalog?' })
    await user.click(within(dialog).getByRole('button', { name: 'Delete book' }))
    await screen.findByText('Book removed from catalog.')

    await user.click(screen.getByRole('link', { name: 'View catalog' }))
    expect(await screen.findByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Piranesi (Illustrated)' }),
    ).not.toBeInTheDocument()
  })

  it('routes Navbar About and Footer About BookTrail to AboutPage', async () => {
    const user = userEvent.setup()

    renderAtRoute('/')

    const mainNav = screen.getByRole('navigation', { name: 'Main navigation' })
    await user.click(within(mainNav).getByRole('link', { name: 'About' }))

    expect(
      await screen.findByRole('heading', {
        name: 'About BookTrail',
      }),
    ).toBeInTheDocument()

    await user.click(within(mainNav).getByRole('link', { name: 'Home' }))
    const footer = screen.getByRole('contentinfo')
    await user.click(within(footer).getByRole('link', { name: 'About BookTrail' }))

    expect(
      await screen.findByRole('heading', {
        name: 'About BookTrail',
      }),
    ).toBeInTheDocument()
  })

  it('protects /loans for guests, preserves destination across login, and shows My loans in Navbar for members', async () => {
    const user = userEvent.setup()

    renderAtRoute('/')

    const mainNav = screen.getByRole('navigation', { name: 'Main navigation' })
    expect(within(mainNav).queryByRole('link', { name: 'My loans' })).not.toBeInTheDocument()

    const footer = screen.getByRole('contentinfo')
    await user.click(within(footer).getByRole('link', { name: 'My loans' }))

    expect(await screen.findByRole('heading', { name: 'Welcome back.' })).toBeInTheDocument()

    await user.type(screen.getByLabelText(/email address/i), 'dilruk@gmail.com')
    await user.type(screen.getByLabelText(/^password/i), 'Reader123!')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('heading', { name: 'My loans' })).toBeInTheDocument()
    expect(within(mainNav).getByRole('link', { name: 'My loans' })).toHaveAttribute(
      'href',
      '/loans',
    )
  })

  it('filters BookListPage when clicking a genre link on HomePage', async () => {
    const user = userEvent.setup()
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue([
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
      {
        id: 'BK-002',
        title: 'The Alchemist',
        author: 'Paulo Coelho',
        genre: 'Fiction',
        description: 'A young shepherd travels in search of his personal legend.',
        publishedYear: 1988,
        totalCopies: 4,
        availableCopies: 2,
        rating: 4.6,
      },
    ])

    renderAtRoute('/')

    const hero = screen.getByRole('region', { name: /good books\.\s*great company\./i })
    await user.click(within(hero).getByRole('link', { name: 'Fiction' }))

    expect(
      await screen.findByRole('heading', { name: 'Find your next great read.' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Filter by genre')).toHaveValue('Fiction')
    expect(screen.getByRole('heading', { name: 'The Alchemist' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Atomic Habits' })).not.toBeInTheDocument()
  })

  it('navigates from NotFoundPage links back to Home and Explore books', async () => {
    const user = userEvent.setup()
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue([])

    const firstRender = renderAtRoute('/non-existent-route')
    await user.click(within(screen.getByRole('main')).getByRole('link', { name: 'Back to home' }))
    expect(
      await screen.findByRole('heading', { name: /good books\.\s*great company\./i }),
    ).toBeInTheDocument()
    firstRender.unmount()

    renderAtRoute('/another-missing-route')
    await user.click(within(screen.getByRole('main')).getByRole('link', { name: 'Explore books' }))
    expect(
      await screen.findByRole('heading', { name: 'Find your next great read.' }),
    ).toBeInTheDocument()
  })

  it('scrolls to top on forward route navigation', async () => {
    const user = userEvent.setup()
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue([])

    renderAtRoute('/')
    scrollSpy.mockClear()

    const mainNav = screen.getByRole('navigation', { name: 'Main navigation' })
    await user.click(within(mainNav).getByRole('link', { name: 'Explore books' }))

    expect(
      await screen.findByRole('heading', { name: 'Find your next great read.' }),
    ).toBeInTheDocument()
    expect(scrollSpy).toHaveBeenCalledWith({ top: 0, behavior: 'auto' })
  })

  it('scrolls to hash target on forward route navigation', async () => {
    const user = userEvent.setup()
    const section = document.createElement('section')
    section.id = 'custom-target'
    const scrollIntoView = vi.fn()
    section.scrollIntoView = scrollIntoView
    document.body.appendChild(section)

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/']}>
          <ScrollLink to="/about#custom-target">Jump to target</ScrollLink>
          <App />
        </MemoryRouter>
      </QueryClientProvider>,
    )

    await user.click(screen.getByRole('link', { name: 'Jump to target' }))

    expect(
      await screen.findByRole('heading', {
        name: 'About BookTrail',
      }),
    ).toBeInTheDocument()
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' })

    section.remove()
  })
  it('resets stale catalog filters when clicking Explore books in Navbar', async () => {
    const user = userEvent.setup()
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue([])
    useBookStore.getState().setSearchQuery('stale query')
    useBookStore.getState().setSelectedGenre('Fiction')
    useBookStore.getState().setCurrentPage(2)

    renderAtRoute('/about')

    const mainNav = screen.getByRole('navigation', { name: 'Main navigation' })
    await user.click(within(mainNav).getByRole('link', { name: 'Explore books' }))

    expect(
      await screen.findByRole('heading', { name: 'Find your next great read.' }),
    ).toBeInTheDocument()
    expect(useBookStore.getState().searchQuery).toBe('')
    expect(useBookStore.getState().selectedGenre).toBe('All')
    expect(useBookStore.getState().currentPage).toBe(1)
  })

  it('re-scrolls to the same hash target when a plain Link is clicked again', async () => {
    const user = userEvent.setup()
    const section = document.createElement('section')
    section.id = 'repeat-target'
    const scrollIntoView = vi.fn()
    section.scrollIntoView = scrollIntoView
    document.body.appendChild(section)

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/about#repeat-target']}>
          <Link to="/about#repeat-target">Jump again</Link>
          <App />
        </MemoryRouter>
      </QueryClientProvider>,
    )

    const link = screen.getByRole('link', { name: 'Jump again' })
    await user.click(link)
    await user.click(link)

    expect(scrollIntoView).toHaveBeenCalledTimes(2)
    expect(scrollIntoView).toHaveBeenLastCalledWith({ behavior: 'auto', block: 'start' })

    section.remove()
  })

  it('removes cached members data from QueryClient when logging out', async () => {
    const user = userEvent.setup()
    useAuthStore.getState().setSession({
      user: {
        id: 'ADM-1',
        name: 'Kamal Dassanayake',
        email: 'kamal24@gmail.com',
        role: 'admin',
      },
      token: 'bt-sim-admin-test',
    })

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })
    queryClient.setQueryData(memberQueryKeys.all, [
      {
        id: 'USR-1',
        name: 'Dilruk Jayasinghe',
        email: 'dilruk@gmail.com',
        role: 'member',
        joinedAt: '2026-01-10T09:00:00.000Z',
        status: 'active',
        lastLoginAt: null,
        loginCount: 0,
      },
    ])

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/about']}>
          <App />
        </MemoryRouter>
      </QueryClientProvider>,
    )

    expect(queryClient.getQueryData(memberQueryKeys.all)).toBeDefined()

    await user.click(screen.getByRole('button', { name: 'Log out' }))
    const logoutDialog = screen.getByRole('dialog', { name: 'Log out?' })
    await user.click(within(logoutDialog).getByRole('button', { name: 'Log out' }))

    expect(useAuthStore.getState().user).toBeNull()
    expect(queryClient.getQueryData(memberQueryKeys.all)).toBeUndefined()
  })
})
