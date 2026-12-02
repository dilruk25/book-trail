import { render, screen } from '@testing-library/react'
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
  it('should display book details when a book is provided', () => {
    renderBookCard()

    expect(screen.getByRole('heading', { name: 'Atomic Habits' })).toBeInTheDocument()
    expect(screen.getByText('James Clear · 2018')).toBeInTheDocument()
    expect(screen.getByText('Self-help')).toBeInTheDocument()
    expect(
      screen.getByText('A practical guide to building good habits and breaking bad ones.'),
    ).toBeInTheDocument()
    expect(screen.getByText('★ 4.8')).toBeInTheDocument()
  })

  it('should display available copy count when copies are available', () => {
    renderBookCard()

    expect(screen.getByText('3/5 available')).toBeInTheDocument()
  })

  it('should display Out of stock when availableCopies is zero', () => {
    renderBookCard({ ...baseBook, availableCopies: 0 })

    expect(screen.getByText('Out of stock')).toBeInTheDocument()
  })

  it('should link to the book details page using the book id', () => {
    renderBookCard()

    const link = screen.getByRole('link', { name: /view details/i })
    expect(link).toHaveAttribute('href', '/books/BK-001')
  })
})
