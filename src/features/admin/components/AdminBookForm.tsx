import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import Button from '../../../components/ui/Button.tsx'
import Feedback from '../../../components/ui/Feedback.tsx'
import InputField from '../../../components/ui/InputField.tsx'
import {
  EMPTY_BOOK_FORM_VALUES,
  bookToFormValues,
  validateBookForm,
} from '../../../services/bookService.ts'
import type { Book, BookFormField, BookFormValues, BookInput } from '../../../types/book.ts'

export interface AdminBookFormProps {
  mode: 'create' | 'edit'
  initialBook: Book | null
  activeLoanCount: number
  isSubmitting: boolean
  submitError: string | null
  onSubmit: (input: BookInput) => Promise<void>
  onCancel: () => void
}

const ALL_TOUCHED: Record<BookFormField, boolean> = {
  title: true,
  author: true,
  genre: true,
  description: true,
  publishedYear: true,
  totalCopies: true,
  availableCopies: true,
  rating: true,
  isbn: true,
  coverImage: true,
}

const AdminBookForm = ({
  mode,
  initialBook,
  activeLoanCount,
  isSubmitting,
  submitError,
  onSubmit,
  onCancel,
}: AdminBookFormProps) => {
  const headingId = useId()
  const descriptionId = useId()
  const descriptionErrorId = useId()
  const titleInputRef = useRef<HTMLInputElement>(null)

  const [values, setValues] = useState<BookFormValues>(() =>
    initialBook ? bookToFormValues(initialBook) : EMPTY_BOOK_FORM_VALUES,
  )
  const [touched, setTouched] = useState<Partial<Record<BookFormField, boolean>>>({})

  useEffect(() => {
    titleInputRef.current?.focus()
  }, [])

  const validation = validateBookForm(values, { minTotalCopies: activeLoanCount })
  const isEditMode = mode === 'edit' && initialBook !== null
  const isSubmitDisabled = !validation.isValid || isSubmitting

  const updateField = (field: BookFormField, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }))
  }

  const markTouched = (field: BookFormField) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
  }

  const fieldError = (field: BookFormField) =>
    touched[field] ? validation.errors[field] : undefined

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTouched(ALL_TOUCHED)

    if (!validation.isValid || !validation.parsedInput || isSubmitting) {
      return
    }

    await onSubmit(validation.parsedInput)
  }

  const descriptionError = fieldError('description')

  return (
    <section
      aria-labelledby={headingId}
      className="flex w-full flex-col gap-[20px] rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[24px] md:p-[32px]"
    >
      <div className="flex flex-wrap items-start justify-between gap-[12px]">
        <div className="flex flex-col gap-[4px]">
          <p className="text-[12px] leading-[1.4] font-semibold tracking-[0.08em] text-[var(--color-accent)] uppercase">
            {isEditMode ? `Editing ${initialBook.id}` : 'New catalog entry'}
          </p>
          <h2
            id={headingId}
            className="font-serif text-[24px] leading-[1.3] font-normal text-[var(--color-text)] md:text-[28px]"
          >
            {isEditMode ? `Edit "${initialBook.title}"` : 'Add a new book'}
          </h2>
        </div>

        <Button variant="secondary" disabled={isSubmitting} onClick={onCancel}>
          Cancel
        </Button>
      </div>

      {submitError && (
        <Feedback compact variant="error" title="Could not save book" message={submitError} />
      )}

      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-[18px]">
        <div className="grid grid-cols-1 gap-[16px] md:grid-cols-2">
          <InputField
            ref={titleInputRef}
            label="Title"
            name="title"
            required
            placeholder="e.g. The Left Hand of Darkness"
            value={values.title}
            disabled={isSubmitting}
            error={fieldError('title')}
            onChange={(event) => updateField('title', event.target.value)}
            onBlur={() => markTouched('title')}
          />

          <InputField
            label="Author"
            name="author"
            required
            placeholder="e.g. Ursula K. Le Guin"
            value={values.author}
            disabled={isSubmitting}
            error={fieldError('author')}
            onChange={(event) => updateField('author', event.target.value)}
            onBlur={() => markTouched('author')}
          />

          <InputField
            label="Genre"
            name="genre"
            required
            placeholder="e.g. Science Fiction"
            value={values.genre}
            disabled={isSubmitting}
            error={fieldError('genre')}
            onChange={(event) => updateField('genre', event.target.value)}
            onBlur={() => markTouched('genre')}
          />

          <InputField
            label="Published year"
            name="publishedYear"
            type="number"
            inputMode="numeric"
            required
            placeholder="e.g. 2020"
            value={values.publishedYear}
            disabled={isSubmitting}
            error={fieldError('publishedYear')}
            onChange={(event) => updateField('publishedYear', event.target.value)}
            onBlur={() => markTouched('publishedYear')}
          />

          <InputField
            label="Total copies"
            name="totalCopies"
            type="number"
            inputMode="numeric"
            min={Math.max(1, activeLoanCount)}
            required
            value={values.totalCopies}
            disabled={isSubmitting}
            helperText={
              activeLoanCount > 0
                ? `${activeLoanCount} ${activeLoanCount === 1 ? 'copy is' : 'copies are'} currently on active loan.`
                : undefined
            }
            error={fieldError('totalCopies')}
            onChange={(event) => updateField('totalCopies', event.target.value)}
            onBlur={() => markTouched('totalCopies')}
          />

          <InputField
            label="Available copies"
            name="availableCopies"
            type="number"
            inputMode="numeric"
            min={0}
            required
            value={values.availableCopies}
            disabled={isSubmitting}
            helperText={
              activeLoanCount > 0
                ? `Catalog base count before ${activeLoanCount} active session ${activeLoanCount === 1 ? 'loan' : 'loans'}.`
                : 'Must not exceed total copies.'
            }
            error={fieldError('availableCopies')}
            onChange={(event) => updateField('availableCopies', event.target.value)}
            onBlur={() => markTouched('availableCopies')}
          />

          <InputField
            label="Rating (0–5)"
            name="rating"
            type="number"
            inputMode="decimal"
            step="0.1"
            min="0"
            max="5"
            required
            value={values.rating}
            disabled={isSubmitting}
            error={fieldError('rating')}
            onChange={(event) => updateField('rating', event.target.value)}
            onBlur={() => markTouched('rating')}
          />

          <InputField
            label="ISBN (optional)"
            name="isbn"
            placeholder="e.g. 978-0735211292"
            helperText="Optional 10- or 13-digit ISBN."
            value={values.isbn}
            disabled={isSubmitting}
            error={fieldError('isbn')}
            onChange={(event) => updateField('isbn', event.target.value)}
            onBlur={() => markTouched('isbn')}
          />
        </div>

        <InputField
          label="Cover image URL (optional)"
          name="coverImage"
          placeholder="https://example.com/cover.jpg"
          helperText="Image URL (https://...) or local path (e.g. /covers/book.jpg)."
          value={values.coverImage}
          disabled={isSubmitting}
          error={fieldError('coverImage')}
          onChange={(event) => updateField('coverImage', event.target.value)}
          onBlur={() => markTouched('coverImage')}
        />

        <div className="flex w-full flex-col gap-[6px]">
          <label
            htmlFor={descriptionId}
            className="text-[14px] leading-[1.45] font-medium text-[var(--color-text)]"
          >
            Description
            <span aria-hidden="true" className="ml-[4px] text-[var(--color-accent)]">
              *
            </span>
          </label>
          <textarea
            id={descriptionId}
            name="description"
            rows={3}
            required
            placeholder="Brief summary of the book..."
            value={values.description}
            disabled={isSubmitting}
            aria-invalid={descriptionError ? true : undefined}
            aria-describedby={descriptionError ? descriptionErrorId : undefined}
            onChange={(event) => updateField('description', event.target.value)}
            onBlur={() => markTouched('description')}
            className={[
              'w-full rounded-[8px] border bg-[var(--color-surface)] px-[14px] py-[11px] text-[15px] leading-[1.5] text-[var(--color-text)] transition placeholder:text-[var(--color-muted)] focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60',
              descriptionError
                ? 'border-red-600 focus:border-red-600 focus:ring-red-600/15 dark:border-red-400 dark:focus:border-red-400'
                : 'border-[var(--color-border)] focus:border-[var(--color-accent)] focus:ring-[var(--color-accent)]/15',
            ].join(' ')}
          />
          {descriptionError && (
            <p
              id={descriptionErrorId}
              className="text-[13px] leading-[1.45] font-medium text-red-600 dark:text-red-400"
            >
              {descriptionError}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-[12px] pt-[4px] sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            disabled={isSubmitting}
            onClick={onCancel}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitDisabled}
            className="w-full sm:w-auto"
          >
            {isSubmitting
              ? isEditMode
                ? 'Saving changes...'
                : 'Adding book...'
              : isEditMode
                ? 'Save changes'
                : 'Add book'}
          </Button>
        </div>
      </form>
    </section>
  )
}

export default AdminBookForm
