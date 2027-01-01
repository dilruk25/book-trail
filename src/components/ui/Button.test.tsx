import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Button from './Button.tsx'

describe('Button', () => {
  it('should render with accessible text, default type button, and primary styling', () => {
    render(<Button>Borrow</Button>)

    const button = screen.getByRole('button', { name: 'Borrow' })
    expect(button).toBeInTheDocument()
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveClass('bg-[var(--color-accent)]', 'text-[var(--color-on-accent)]')
  })

  it('should render secondary variant styling when variant is secondary', () => {
    render(<Button variant="secondary">Previous</Button>)

    const button = screen.getByRole('button', { name: 'Previous' })
    expect(button).toHaveClass(
      'bg-[var(--color-surface)]',
      'border-[var(--color-border)]',
      'text-[var(--color-accent)]',
      'hover:bg-[var(--color-tint)]',
    )
  })

  it('should call onClick handler when clicked', async () => {
    const user = userEvent.setup()
    const handleClick = vi.fn()
    render(<Button onClick={handleClick}>Borrow</Button>)

    await user.click(screen.getByRole('button', { name: 'Borrow' }))

    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('should not call onClick handler when disabled', async () => {
    const user = userEvent.setup()
    const handleClick = vi.fn()
    render(
      <Button disabled onClick={handleClick}>
        Borrow
      </Button>,
    )

    const button = screen.getByRole('button', { name: 'Borrow' })
    expect(button).toBeDisabled()

    await user.click(button)
    expect(handleClick).not.toHaveBeenCalled()
  })
})
