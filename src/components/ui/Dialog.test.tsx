import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Dialog from './Dialog.tsx'

describe('Dialog', () => {
  it('should render nothing when closed', () => {
    const { container } = render(
      <Dialog
        open={false}
        title="Start a new chapter?"
        description="Borrow this book for 14 days."
        confirmLabel="Confirm borrowing"
        onConfirm={vi.fn()}
        onClose={vi.fn()}
      />,
    )

    expect(container).toBeEmptyDOMElement()
  })

  it('should render accessible dialog content and handle confirm and cancel actions', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    const onClose = vi.fn()

    render(
      <Dialog
        open
        title="Start a new chapter?"
        description="Borrow this book for 14 days."
        confirmLabel="Confirm borrowing"
        cancelLabel="Keep reading"
        onConfirm={onConfirm}
        onClose={onClose}
      />,
    )

    const dialog = screen.getByRole('dialog', { name: 'Start a new chapter?' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByText('Borrow this book for 14 days.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Keep reading' }))
    expect(onClose).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Confirm borrowing' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it('should close on Escape key and prevent closing while submitting', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()

    const { rerender } = render(
      <Dialog
        open
        title="Ready to pass it along?"
        description="Return today."
        confirmLabel="Confirm return"
        onConfirm={vi.fn()}
        onClose={onClose}
      />,
    )

    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)

    rerender(
      <Dialog
        open
        isSubmitting
        errorMessage="Unable to complete request."
        title="Ready to pass it along?"
        description="Return today."
        confirmLabel="Confirm return"
        onConfirm={vi.fn()}
        onClose={onClose}
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Unable to complete request.')
    expect(screen.getByRole('button', { name: 'Keep reading' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Processing...' })).toBeDisabled()

    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('preserves focus when onClose changes or isSubmitting flips true', () => {
    const { rerender } = render(
      <Dialog
        open
        title="Confirm action?"
        description="Proceed now."
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        onConfirm={vi.fn()}
        onClose={() => {}}
      />,
    )

    const confirmButton = screen.getByRole('button', { name: 'Confirm' })
    confirmButton.focus()
    expect(confirmButton).toHaveFocus()

    rerender(
      <Dialog
        open
        isSubmitting
        title="Confirm action?"
        description="Proceed now."
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        onConfirm={vi.fn()}
        onClose={() => {}}
      />,
    )

    expect(screen.getByRole('button', { name: 'Cancel' })).not.toHaveFocus()
  })

  it('traps Tab and Shift+Tab focus inside the dialog', async () => {
    const user = userEvent.setup()

    render(
      <>
        <button type="button">Outside before</button>
        <Dialog
          open
          title="Confirm action?"
          description="Proceed now."
          confirmLabel="Confirm"
          cancelLabel="Cancel"
          onConfirm={vi.fn()}
          onClose={vi.fn()}
        />
        <button type="button">Outside after</button>
      </>,
    )

    const cancelButton = screen.getByRole('button', { name: 'Cancel' })
    const confirmButton = screen.getByRole('button', { name: 'Confirm' })

    expect(cancelButton).toHaveFocus()
    await user.tab()
    expect(confirmButton).toHaveFocus()
    await user.tab()
    expect(cancelButton).toHaveFocus()

    await user.tab({ shift: true })
    expect(confirmButton).toHaveFocus()
  })
})
