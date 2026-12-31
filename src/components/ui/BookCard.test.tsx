import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import type { Book } from '../../types/book.ts'
import BookCard from './BookCard.tsx'

const baseBook: Book = {
  id: 'BK-001',
  title: 'Atomic Habits',
  author: 'James Clear',
  genre: 'Self-help',
  description: 'A practical guide to building good habits and breaking bad ones.',
  publishedYear: 2018,
  totalCopies: 5,
  availableCopies: 3,
  rating: 4.8,
}

const renderBookCard = (book: Book = baseBook) => {
  return render(
    <MemoryRouter>
      <BookCard {...book} />
    </MemoryRouter>,
  )
}

describe('BookCard', () => {
  it('should render title, author, and link to book details page', () => {
    renderBookCard({ ...baseBook, coverImage: 'https://example.com/atomic-habits.jpg' })

    expect(screen.getByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
    expect(screen.getByText('James Clear', { selector: 'p' })).toBeInTheDocument()
    expect(screen.getByRole('link')).toHaveAttribute('href', '/books/BK-001')
  })

  it('should render Available badge when availableCopies is greater than zero', () => {
    renderBookCard()

    expect(screen.getByText('● Available')).toBeInTheDocument()
  })

  it('should render On loan badge when availableCopies is zero', () => {
    renderBookCard({ ...baseBook, availableCopies: 0 })

    expect(screen.getByText('● On loan')).toBeInTheDocument()
  })

  it('should render typographic cover fallback when coverImage is omitted', () => {
    renderBookCard()

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('Self-help')).toBeInTheDocument()
  })

  it('should show typographic cover while coverImage is loading and reveal image on load', () => {
    renderBookCard({ ...baseBook, coverImage: 'https://example.com/atomic-habits.jpg' })

    const coverImg = screen.getByRole('img', { name: 'Atomic Habits cover' })
    expect(coverImg).toHaveAttribute('src', 'https://example.com/atomic-habits.jpg')
    expect(coverImg).toHaveClass('opacity-0')
    expect(screen.getByText('Self-help')).toBeInTheDocument()

    fireEvent.load(coverImg)

    expect(coverImg).toHaveClass('opacity-100')
    expect(screen.queryByText('Self-help')).not.toBeInTheDocument()
  })

  it('should keep typographic cover fallback when coverImage fails to load', () => {
    renderBookCard({ ...baseBook, coverImage: 'https://example.com/broken-cover.jpg' })

    const coverImg = screen.getByRole('img', { name: 'Atomic Habits cover' })
    expect(coverImg).toHaveAttribute('src', 'https://example.com/broken-cover.jpg')
    expect(screen.getByText('Self-help')).toBeInTheDocument()

    fireEvent.error(coverImg)

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('Self-help')).toBeInTheDocument()
  })

  it('should request Open Library -M covers lazily for card thumbnails', () => {
    renderBookCard({
      ...baseBook,
      coverImage: 'https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg?default=false',
    })

    const coverImg = screen.getByRole('img', { name: 'Atomic Habits cover' })
    expect(coverImg).toHaveAttribute(
      'src',
      'https://covers.openlibrary.org/b/isbn/9780735211292-M.jpg?default=false',
    )
    expect(coverImg).toHaveAttribute('loading', 'lazy')
    expect(coverImg).toHaveAttribute('width', '144')
    expect(coverImg).toHaveAttribute('height', '216')
  })

  it('should ignore unsafe coverImage protocols and show typographic fallback', () => {
    renderBookCard({
      ...baseBook,
      coverImage: 'file:///etc/passwd',
    })

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('Self-help')).toBeInTheDocument()
  })
})
