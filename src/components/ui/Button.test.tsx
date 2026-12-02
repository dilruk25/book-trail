import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Button from './Button.tsx'

describe('Button', () => {
  it('should render with accessible text and default type button', () => {
    render(<Button>Borrow</Button>)

    const button = screen.getByRole('button', { name: 'Borrow' })
    expect(button).toBeInTheDocument()
    expect(button).toHaveAttribute('type', 'button')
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
