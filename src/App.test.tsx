import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App.tsx'
import * as bookService from './services/bookService.ts'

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
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should render HomePage when navigating to root path', () => {
    renderAtRoute('/')

    expect(
      screen.getByRole('heading', { name: /good books\.\s*great company\./i }),
    ).toBeInTheDocument()
  })

  it('should render BookListPage when navigating to /books', async () => {
    vi.spyOn(bookService, 'fetchBooks').mockResolvedValue([])

    renderAtRoute('/books')

    expect(await screen.findByRole('heading', { name: 'Books' })).toBeInTheDocument()
  })

  it('should render NotFoundPage when navigating to an unknown route', () => {
    renderAtRoute('/unknown-page')

    expect(screen.getByRole('heading', { name: '404 - Page Not Found' })).toBeInTheDocument()
  })
})
