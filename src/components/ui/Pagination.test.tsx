import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Pagination from './Pagination.tsx'

describe('Pagination', () => {
  it('should render nothing when totalPages is 1 or less', () => {
    const { container } = render(
      <Pagination currentPage={1} totalPages={1} tokens={[]} onPageChange={vi.fn()} />,
    )

    expect(container).toBeEmptyDOMElement()
  })

  it('should disable Previous on first page and Next on last page', () => {
    const { rerender } = render(
      <Pagination currentPage={1} totalPages={5} tokens={[1, 2, 3, 4, 5]} onPageChange={vi.fn()} />,
    )

    expect(screen.getByRole('button', { name: '← Previous' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Next →' })).toBeEnabled()

    rerender(
      <Pagination currentPage={5} totalPages={5} tokens={[1, 2, 3, 4, 5]} onPageChange={vi.fn()} />,
    )

    expect(screen.getByRole('button', { name: '← Previous' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Next →' })).toBeDisabled()
  })

  it('should mark current page with aria-current="page" and render non-interactive ellipsis', () => {
    render(
      <Pagination
        currentPage={2}
        totalPages={208}
        tokens={[1, 2, 3, 'ellipsis', 208]}
        onPageChange={vi.fn()}
      />,
    )

    expect(screen.getByRole('button', { name: '2' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: '1' })).not.toHaveAttribute('aria-current')

    const ellipsis = screen.getByText('…')
    expect(ellipsis).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('button', { name: '…' })).not.toBeInTheDocument()
  })

  it('should invoke onPageChange for page buttons, Previous, and Next', async () => {
    const user = userEvent.setup()
    const handlePageChange = vi.fn()

    render(
      <Pagination
        currentPage={3}
        totalPages={10}
        tokens={[1, 'ellipsis', 2, 3, 4, 'ellipsis', 10]}
        onPageChange={handlePageChange}
      />,
    )

    await user.click(screen.getByRole('button', { name: '← Previous' }))
    await user.click(screen.getByRole('button', { name: '4' }))
    await user.click(screen.getByRole('button', { name: 'Next →' }))

    expect(handlePageChange).toHaveBeenNthCalledWith(1, 2)
    expect(handlePageChange).toHaveBeenNthCalledWith(2, 4)
    expect(handlePageChange).toHaveBeenNthCalledWith(3, 4)
  })
})
