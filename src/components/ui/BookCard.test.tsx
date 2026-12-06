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
    expect(screen.getByText('James Clear')).toBeInTheDocument()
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

  it('should render cover image when coverImage is provided and fall back on error', () => {
    renderBookCard({ ...baseBook, coverImage: 'https://example.com/broken-cover.jpg' })

    const coverImg = screen.getByRole('img', { name: 'Atomic Habits cover' })
    expect(coverImg).toHaveAttribute('src', 'https://example.com/broken-cover.jpg')

    fireEvent.error(coverImg)

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('Self-help')).toBeInTheDocument()
  })
})
