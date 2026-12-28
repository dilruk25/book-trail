import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import Button from '../../../components/ui/Button.tsx'
import Dialog from '../../../components/ui/Dialog.tsx'
import Feedback from '../../../components/ui/Feedback.tsx'
import { getEffectiveAvailableCopies } from '../../../services/loanService.ts'
import type { AuthUser } from '../../../types/auth.ts'
import type { Book } from '../../../types/book.ts'
import type { LoanRecord } from '../../../types/loan.ts'
import type { MemberActivityRecord } from '../../../types/member.ts'
import AdminCatalogSection from './AdminCatalogSection.tsx'
import AdminMembersSection from './AdminMembersSection.tsx'
import AdminOverviewSection from './AdminOverviewSection.tsx'

export type AdminDashboardTab = 'overview' | 'catalog' | 'members'

export interface AdminActionFeedback {
  title: string
  message: string
}

export interface AdminDashboardSectionProps {
  activeTab: AdminDashboardTab
  user: AuthUser | null
  books: Book[]
  members: MemberActivityRecord[]
  loans: LoanRecord[]
  isLoading: boolean
  isError: boolean
  errorMessage: string
  isMembersLoading: boolean
  isMembersError: boolean
  membersErrorMessage: string
  isFormOpen: boolean
  actionFeedback: AdminActionFeedback | null
  bookPendingDelete: Book | null
  isDeleting: boolean
  deleteError: string | null
  formSlot?: ReactNode
  onTabChange: (tab: AdminDashboardTab) => void
  onRetry: () => void
  onRetryMembers: () => void
  onOpenCreate: () => void
  onOpenEdit: (book: Book) => void
  onRequestDelete: (book: Book) => void
  onConfirmDelete: () => void
  onCloseDeleteDialog: () => void
  onDismissFeedback: () => void
}

const DASHBOARD_TABS: readonly { id: AdminDashboardTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'catalog', label: 'Catalog' },
  { id: 'members', label: 'Members' },
]

const AdminDashboardSection = ({
  activeTab,
  user,
  books,
  members,
  loans,
  isLoading,
  isError,
  errorMessage,
  isMembersLoading,
  isMembersError,
  membersErrorMessage,
  isFormOpen,
  actionFeedback,
  bookPendingDelete,
  isDeleting,
  deleteError,
  formSlot,
  onTabChange,
  onRetry,
  onRetryMembers,
  onOpenCreate,
  onOpenEdit,
  onRequestDelete,
  onConfirmDelete,
  onCloseDeleteDialog,
  onDismissFeedback,
}: AdminDashboardSectionProps) => {
  const tabRefs = useRef<Partial<Record<AdminDashboardTab, HTMLButtonElement | null>>>({})

  const effectiveAvailableTotal = books.reduce(
    (sum, book) => sum + getEffectiveAvailableCopies(book, loans),
    0,
  )

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number | null = null
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % DASHBOARD_TABS.length
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + DASHBOARD_TABS.length) % DASHBOARD_TABS.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = DASHBOARD_TABS.length - 1
    }

    if (nextIndex === null) {
      return
    }

    event.preventDefault()
    const nextTab = DASHBOARD_TABS[nextIndex].id
    onTabChange(nextTab)
    tabRefs.current[nextTab]?.focus()
  }

  return (
    <section
      aria-labelledby="admin-dashboard-title"
      className="mx-auto flex w-full max-w-[1440px] flex-col gap-[24px] px-[24px] py-[28px] md:px-[40px] md:py-[40px] lg:px-[64px] xl:px-[96px]"
    >
      <header className="flex flex-col justify-between gap-[20px] rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[24px] md:flex-row md:items-end md:p-[32px]">
        <div className="flex flex-col gap-[8px]">
          <h1
            id="admin-dashboard-title"
            className="font-serif text-[32px] leading-[1.2] font-normal text-[var(--color-text)] md:text-[40px]"
          >
            Dashboard
          </h1>
          <p className="text-[15px] leading-[1.55] text-[var(--color-muted)]">
            Signed in as{' '}
            <span className="font-medium text-[var(--color-text)]">
              {user?.name ?? 'Administrator'}
            </span>{' '}
            ({user?.email ?? 'admin'}).
          </p>
          <p className="rounded-[8px] border border-[var(--color-demo-border)] bg-[var(--color-demo-bg)] px-[12px] py-[8px] text-[13px] leading-[1.5] font-medium text-[var(--color-demo-text)]">
            Edits reset when you reload the page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-[12px]">
          <Link
            to="/books"
            className="inline-flex min-h-[48px] items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[20px] py-[12px] text-[14px] leading-[1.45] font-semibold text-[var(--color-accent)] transition hover:bg-[var(--color-tint)]/50"
          >
            View catalog
          </Link>
          <Button variant="primary" disabled={isFormOpen} onClick={onOpenCreate}>
            + Add book
          </Button>
        </div>
      </header>

      <div
        role="tablist"
        aria-label="Admin dashboard sections"
        className="flex gap-[8px] overflow-x-auto border-b border-[var(--color-border)] pb-[1px]"
      >
        {DASHBOARD_TABS.map((tab, index) => {
          const isSelected = activeTab === tab.id
          const count =
            tab.id === 'catalog' ? books.length : tab.id === 'members' ? members.length : null

          return (
            <button
              key={tab.id}
              ref={(element) => {
                tabRefs.current[tab.id] = element
              }}
              id={`admin-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`admin-panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onTabChange(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={[
                'inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-[8px] border-b-2 px-[16px] py-[10px] text-[14px] leading-[1.45] font-semibold whitespace-nowrap transition',
                isSelected
                  ? 'border-[var(--color-accent)] text-[var(--color-accent)]'
                  : 'border-transparent text-[var(--color-muted)] hover:border-[var(--color-border)] hover:text-[var(--color-text)]',
              ].join(' ')}
            >
              <span>{tab.label}</span>
              {count !== null && (
                <span
                  aria-hidden="true"
                  className="rounded-[40px] bg-[var(--color-tint)] px-[8px] py-[1px] text-[12px] font-medium text-[var(--color-text)]"
                >
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {actionFeedback && (
        <Feedback
          compact
          variant="success"
          title={actionFeedback.title}
          message={actionFeedback.message}
          action={
            <Button variant="secondary" onClick={onDismissFeedback}>
              Dismiss
            </Button>
          }
        />
      )}

      <div
        id={`admin-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`admin-tab-${activeTab}`}
        className="scroll-target flex flex-col gap-[24px]"
      >
        {activeTab === 'overview' && (
          <AdminOverviewSection
            books={books}
            members={members}
            loans={loans}
            currentUserId={user?.id}
            effectiveAvailableTotal={effectiveAvailableTotal}
            isBooksLoading={isLoading}
            isBooksError={isError}
            booksErrorMessage={errorMessage}
            isMembersLoading={isMembersLoading}
            isMembersError={isMembersError}
            membersErrorMessage={membersErrorMessage}
            onRetryBooks={onRetry}
            onRetryMembers={onRetryMembers}
          />
        )}

        {activeTab === 'catalog' && (
          <AdminCatalogSection
            books={books}
            loans={loans}
            isLoading={isLoading}
            isError={isError}
            errorMessage={errorMessage}
            formSlot={formSlot}
            onRetry={onRetry}
            onOpenCreate={onOpenCreate}
            onOpenEdit={onOpenEdit}
            onRequestDelete={onRequestDelete}
          />
        )}

        {activeTab === 'members' && (
          <AdminMembersSection
            members={members}
            loans={loans}
            currentUserId={user?.id}
            isLoading={isMembersLoading}
            isError={isMembersError}
            errorMessage={membersErrorMessage}
            onRetry={onRetryMembers}
          />
        )}
      </div>

      <Dialog
        open={Boolean(bookPendingDelete)}
        title="Remove book from catalog?"
        description={
          bookPendingDelete
            ? `Delete "${bookPendingDelete.title}" by ${bookPendingDelete.author}? This only affects the current session.`
            : ''
        }
        confirmLabel="Delete book"
        cancelLabel="Cancel"
        isSubmitting={isDeleting}
        errorMessage={deleteError}
        onConfirm={onConfirmDelete}
        onClose={onCloseDeleteDialog}
      />
    </section>
  )
}

export default AdminDashboardSection
