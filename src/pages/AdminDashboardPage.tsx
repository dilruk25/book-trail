import { useState } from 'react'
import { useSearchParams } from 'react-router'
import AdminBookForm from '../features/admin/components/AdminBookForm.tsx'
import AdminDashboardSection, {
  type AdminActionFeedback,
  type AdminDashboardTab,
} from '../features/admin/components/AdminDashboardSection.tsx'
import {
  useBooksQuery,
  useCreateBookMutation,
  useDeleteBookMutation,
  useUpdateBookMutation,
} from '../hooks/useBooksQuery.ts'
import { useMembersQuery } from '../hooks/useMembersQuery.ts'
import { useAuthStore } from '../stores/useAuthStore.ts'
import { useLoanState } from '../stores/useLoanStore.ts'
import type { Book, BookInput } from '../types/book.ts'
import type { MemberActivityRecord } from '../types/member.ts'

type FormState = { mode: 'create' } | { mode: 'edit'; book: Book } | null

const EMPTY_BOOKS: Book[] = []
const EMPTY_MEMBERS: MemberActivityRecord[] = []

const parseDashboardTab = (value: string | null): AdminDashboardTab => {
  if (value === 'catalog' || value === 'members') {
    return value
  }
  return 'overview'
}

const AdminDashboardPage = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = parseDashboardTab(searchParams.get('tab'))

  const user = useAuthStore((state) => state.user)
  const { data: books = EMPTY_BOOKS, isLoading, isError, error, refetch } = useBooksQuery()
  const {
    data: members = EMPTY_MEMBERS,
    isLoading: isMembersLoading,
    isError: isMembersError,
    error: membersError,
    refetch: refetchMembers,
  } = useMembersQuery()
  const { loans } = useLoanState()

  const createBookMutation = useCreateBookMutation()
  const updateBookMutation = useUpdateBookMutation()
  const deleteBookMutation = useDeleteBookMutation()

  const [formState, setFormState] = useState<FormState>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [actionFeedback, setActionFeedback] = useState<AdminActionFeedback | null>(null)
  const [bookPendingDelete, setBookPendingDelete] = useState<Book | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const isSubmittingForm = createBookMutation.isPending || updateBookMutation.isPending

  const editingActiveLoanCount =
    formState?.mode === 'edit'
      ? loans.filter((loan) => loan.bookId === formState.book.id && loan.status === 'active').length
      : 0

  const handleTabChange = (tab: AdminDashboardTab) => {
    setSearchParams(tab === 'overview' ? {} : { tab })
  }

  const handleOpenCreate = () => {
    setFormError(null)
    setActionFeedback(null)
    handleTabChange('catalog')
    setFormState({ mode: 'create' })
  }

  const handleOpenEdit = (book: Book) => {
    setFormError(null)
    setActionFeedback(null)
    handleTabChange('catalog')
    setFormState({ mode: 'edit', book })
  }

  const handleCancelForm = () => {
    if (isSubmittingForm) {
      return
    }
    setFormError(null)
    setFormState(null)
  }

  const handleFormSubmit = async (input: BookInput) => {
    if (!formState) {
      return
    }

    setFormError(null)

    try {
      if (formState.mode === 'create') {
        const createdBook = await createBookMutation.mutateAsync(input)
        setFormState(null)
        setActionFeedback({
          title: 'Book added to catalog.',
          message: `"${createdBook.title}" (${createdBook.id}) is now available in the catalog.`,
        })
      } else {
        const updatedBook = await updateBookMutation.mutateAsync({
          id: formState.book.id,
          input,
          loans,
        })
        setFormState(null)
        setActionFeedback({
          title: 'Book details updated.',
          message: `Saved changes to "${updatedBook.title}" (${updatedBook.id}).`,
        })
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save book changes.')
    }
  }

  const handleRequestDelete = (book: Book) => {
    setDeleteError(null)
    setBookPendingDelete(book)
  }

  const handleCloseDeleteDialog = () => {
    if (deleteBookMutation.isPending) {
      return
    }
    setDeleteError(null)
    setBookPendingDelete(null)
  }

  const handleConfirmDelete = async () => {
    if (!bookPendingDelete) {
      return
    }

    setDeleteError(null)

    try {
      await deleteBookMutation.mutateAsync({ id: bookPendingDelete.id, loans })
      const deletedTitle = bookPendingDelete.title
      if (formState?.mode === 'edit' && formState.book.id === bookPendingDelete.id) {
        setFormState(null)
      }
      setBookPendingDelete(null)
      setActionFeedback({
        title: 'Book removed from catalog.',
        message: `"${deletedTitle}" has been removed from this session catalog.`,
      })
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Unable to delete this book.')
    }
  }

  const errorMessage = error instanceof Error ? error.message : 'Unable to load books.'
  const membersErrorMessage =
    membersError instanceof Error ? membersError.message : 'Unable to load members.'

  return (
    <AdminDashboardSection
      activeTab={activeTab}
      user={user}
      books={books}
      members={members}
      loans={loans}
      isLoading={isLoading}
      isError={isError}
      errorMessage={errorMessage}
      isMembersLoading={isMembersLoading}
      isMembersError={isMembersError}
      membersErrorMessage={membersErrorMessage}
      isFormOpen={formState !== null}
      actionFeedback={actionFeedback}
      bookPendingDelete={bookPendingDelete}
      isDeleting={deleteBookMutation.isPending}
      deleteError={deleteError}
      onTabChange={handleTabChange}
      onRetry={() => {
        void refetch()
      }}
      onRetryMembers={() => {
        void refetchMembers()
      }}
      onOpenCreate={handleOpenCreate}
      onOpenEdit={handleOpenEdit}
      onRequestDelete={handleRequestDelete}
      onConfirmDelete={() => {
        void handleConfirmDelete()
      }}
      onCloseDeleteDialog={handleCloseDeleteDialog}
      onDismissFeedback={() => setActionFeedback(null)}
      formSlot={
        formState ? (
          <AdminBookForm
            key={formState.mode === 'edit' ? `edit-${formState.book.id}` : 'create'}
            mode={formState.mode}
            initialBook={formState.mode === 'edit' ? formState.book : null}
            activeLoanCount={editingActiveLoanCount}
            isSubmitting={isSubmittingForm}
            submitError={formError}
            onSubmit={handleFormSubmit}
            onCancel={handleCancelForm}
          />
        ) : undefined
      }
    />
  )
}

export default AdminDashboardPage
