import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import Badge from '../../../components/ui/Badge.tsx'
import Button from '../../../components/ui/Button.tsx'
import Dialog from '../../../components/ui/Dialog.tsx'
import Feedback from '../../../components/ui/Feedback.tsx'
import FilterSelect, { type FilterSelectOption } from '../../../components/ui/FilterSelect.tsx'
import Pagination from '../../../components/ui/Pagination.tsx'
import SearchBox from '../../../components/ui/SearchBox.tsx'
import { filterBooks, getBookGenres } from '../../../services/bookService.ts'
import { getEffectiveAvailableCopies } from '../../../services/loanService.ts'
import { getPaginationTokens, paginateItems } from '../../../services/paginationService.ts'
import { scrollToTarget } from '../../../services/scrollService.ts'
import type { AuthUser } from '../../../types/auth.ts'
import type { AvailabilityFilter, Book } from '../../../types/book.ts'
import type { LoanRecord } from '../../../types/loan.ts'
import type { MemberActivityRecord } from '../../../types/member.ts'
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

type RatingFilter = 'all' | '4.5' | '4.0' | 'below-4.0'

const AVAILABILITY_OPTIONS: readonly FilterSelectOption<AvailabilityFilter>[] = [
  { value: 'all', label: 'Availability: All' },
  { value: 'available', label: 'Availability: Available' },
  { value: 'on-loan', label: 'Availability: On loan' },
]

const RATING_OPTIONS: readonly FilterSelectOption<RatingFilter>[] = [
  { value: 'all', label: 'Rating: All' },
  { value: '4.5', label: 'Rating: 4.5 & up' },
  { value: '4.0', label: 'Rating: 4.0 & up' },
  { value: 'below-4.0', label: 'Rating: Below 4.0' },
]

const ADMIN_CATALOG_PAGE_SIZE = 10

const ROW_GRID_CLASSES =
  'lg:grid lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_64px_170px_64px_auto] lg:items-center lg:gap-[16px]'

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
  const [catalogSearchQuery, setCatalogSearchQuery] = useState('')
  const [catalogGenre, setCatalogGenre] = useState('All')
  const [catalogAvailability, setCatalogAvailability] = useState<AvailabilityFilter>('all')
  const [catalogRating, setCatalogRating] = useState<RatingFilter>('all')
  const [catalogPage, setCatalogPage] = useState(1)

  const effectiveAvailableTotal = books.reduce(
    (sum, book) => sum + getEffectiveAvailableCopies(book, loans),
    0,
  )

  const catalogGenres = useMemo(() => getBookGenres(books), [books])
  const activeCatalogGenre = catalogGenres.includes(catalogGenre) ? catalogGenre : 'All'
  const catalogGenreOptions = useMemo(
    () =>
      catalogGenres.map((genre) => ({
        value: genre,
        label: genre === 'All' ? 'All genres' : genre,
      })),
    [catalogGenres],
  )

  const filteredBooks = useMemo(() => {
    const matched = filterBooks(books, {
      searchQuery: catalogSearchQuery,
      selectedGenre: activeCatalogGenre,
      availability: 'all',
    })

    return matched.filter((book) => {
      const effectiveAvailable = getEffectiveAvailableCopies(book, loans)
      const matchesAvailability =
        catalogAvailability === 'all' ||
        (catalogAvailability === 'available' ? effectiveAvailable > 0 : effectiveAvailable === 0)
      const matchesRating =
        catalogRating === 'all' ||
        (catalogRating === '4.5' && book.rating >= 4.5) ||
        (catalogRating === '4.0' && book.rating >= 4.0) ||
        (catalogRating === 'below-4.0' && book.rating < 4.0)

      return matchesAvailability && matchesRating
    })
  }, [books, loans, catalogSearchQuery, activeCatalogGenre, catalogAvailability, catalogRating])

  const paginatedCatalog = useMemo(
    () => paginateItems(filteredBooks, catalogPage, ADMIN_CATALOG_PAGE_SIZE),
    [filteredBooks, catalogPage],
  )
  const catalogPaginationTokens = useMemo(
    () => getPaginationTokens(paginatedCatalog.currentPage, paginatedCatalog.totalPages),
    [paginatedCatalog.currentPage, paginatedCatalog.totalPages],
  )

  const handleCatalogSearchChange = (value: string) => {
    setCatalogSearchQuery(value)
    setCatalogPage(1)
  }

  const handleCatalogGenreChange = (genre: string) => {
    setCatalogGenre(genre)
    setCatalogPage(1)
  }

  const handleCatalogAvailabilityChange = (value: AvailabilityFilter) => {
    setCatalogAvailability(value)
    setCatalogPage(1)
  }

  const handleCatalogRatingChange = (value: RatingFilter) => {
    setCatalogRating(value)
    setCatalogPage(1)
  }

  const handleCatalogPageChange = (page: number) => {
    setCatalogPage(page)
    if (page !== paginatedCatalog.currentPage) {
      scrollToTarget('admin-panel-catalog')
    }
  }

  const resetCatalogFilters = () => {
    setCatalogSearchQuery('')
    setCatalogGenre('All')
    setCatalogAvailability('all')
    setCatalogRating('all')
    setCatalogPage(1)
  }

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
          <>
            {formSlot}

            {isLoading ? (
              <Feedback variant="loading" title="Loading books…" message="Getting the catalog." />
            ) : isError ? (
              <Feedback
                variant="error"
                title="Could not load books"
                message={errorMessage}
                action={
                  <Button variant="secondary" onClick={onRetry}>
                    Try again
                  </Button>
                }
              />
            ) : books.length === 0 ? (
              <Feedback
                variant="empty"
                title="No books yet"
                message="No books yet. Add one to get started."
                action={
                  <Button variant="primary" onClick={onOpenCreate}>
                    + Add book
                  </Button>
                }
              />
            ) : (
              <div className="flex flex-col gap-[20px]">
                <section
                  aria-label="Search and filter catalog books"
                  className="flex flex-col gap-[24px] rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[20px] md:p-[24px]"
                >
                  <SearchBox
                    id="admin-book-search-input"
                    value={catalogSearchQuery}
                    onChange={handleCatalogSearchChange}
                    onSubmit={() => setCatalogPage(1)}
                    placeholder="Search by title, author, or ISBN"
                    ariaLabel="Search catalog books by title, author, or ISBN"
                    submitLabel="Search"
                  />

                  <div className="flex flex-col gap-[16px] md:flex-row md:flex-wrap md:items-center">
                    <FilterSelect
                      label="Filter catalog by genre"
                      value={activeCatalogGenre}
                      options={catalogGenreOptions}
                      onChange={handleCatalogGenreChange}
                      className="md:min-w-[180px]"
                    />

                    <FilterSelect
                      label="Filter catalog by availability"
                      value={catalogAvailability}
                      options={AVAILABILITY_OPTIONS}
                      onChange={handleCatalogAvailabilityChange}
                    />

                    <FilterSelect
                      label="Filter catalog by rating"
                      value={catalogRating}
                      options={RATING_OPTIONS}
                      onChange={handleCatalogRatingChange}
                    />
                  </div>
                </section>

                <p className="text-[14px] leading-[1.55] text-[var(--color-muted)]">
                  {filteredBooks.length > 0
                    ? `Showing ${paginatedCatalog.startIndex}–${paginatedCatalog.endIndex} of ${filteredBooks.length.toLocaleString()} books`
                    : `Showing 0 of ${books.length.toLocaleString()} books`}
                </p>

                {filteredBooks.length === 0 ? (
                  <Feedback
                    variant="empty"
                    title="No matching books"
                    message="No books match those filters."
                    action={
                      <Button variant="secondary" onClick={resetCatalogFilters}>
                        Clear filters
                      </Button>
                    }
                  />
                ) : (
                  <>
                    <div className="lg:overflow-hidden lg:rounded-[16px] lg:border lg:border-[var(--color-border)] lg:bg-[var(--color-surface)]">
                      <div
                        aria-hidden="true"
                        className={`hidden border-b border-[var(--color-border)] bg-[var(--color-tint)]/50 px-[20px] py-[14px] text-[12px] font-semibold tracking-[0.06em] text-[var(--color-muted)] uppercase ${ROW_GRID_CLASSES}`}
                      >
                        <span>Book</span>
                        <span>Genre</span>
                        <span>Year</span>
                        <span>Availability</span>
                        <span>Rating</span>
                        <span className="text-right">Actions</span>
                      </div>

                      <ul
                        aria-label="Book catalog inventory"
                        className="grid grid-cols-1 gap-[16px] md:grid-cols-2 lg:flex lg:flex-col lg:gap-0 lg:divide-y lg:divide-[var(--color-border)]"
                      >
                        {paginatedCatalog.items.map((book) => {
                          const effectiveAvailable = getEffectiveAvailableCopies(book, loans)
                          return (
                            <li
                              key={book.id}
                              className={`flex flex-col gap-[12px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[20px] transition lg:rounded-none lg:border-0 lg:bg-transparent lg:px-[20px] lg:py-[16px] lg:hover:bg-[var(--color-tint)]/25 ${ROW_GRID_CLASSES}`}
                            >
                              <div className="min-w-0">
                                <h2 className="font-serif text-[19px] leading-[1.35] font-medium text-[var(--color-text)] lg:text-[17px]">
                                  <Link
                                    to={`/books/${book.id}`}
                                    className="hover:text-[var(--color-accent)] hover:underline"
                                  >
                                    {book.title}
                                  </Link>
                                </h2>
                                <p className="mt-[2px] text-[13px] text-[var(--color-muted)]">
                                  {book.author} · {book.id}
                                  {book.isbn ? ` · ${book.isbn}` : ''}
                                </p>
                              </div>

                              <p className="text-[14px] text-[var(--color-text)]">
                                <span className="font-medium text-[var(--color-muted)] lg:hidden">
                                  Genre:{' '}
                                </span>
                                {book.genre}
                              </p>

                              <p className="text-[14px] text-[var(--color-muted)]">
                                <span className="font-medium lg:hidden">Year: </span>
                                {book.publishedYear}
                              </p>

                              <div className="flex flex-wrap items-center gap-[8px]">
                                <Badge available={effectiveAvailable > 0} />
                                <span className="text-[13px] text-[var(--color-muted)]">
                                  {effectiveAvailable} / {book.totalCopies}
                                </span>
                              </div>

                              <p className="text-[14px] text-[var(--color-text)]">
                                ★ {book.rating.toFixed(1)}
                              </p>

                              <div className="flex gap-[8px] pt-[4px] lg:justify-end lg:pt-0">
                                <Button
                                  variant="secondary"
                                  aria-label={`Edit ${book.title}`}
                                  onClick={() => onOpenEdit(book)}
                                  className="flex-1 px-[14px] py-[10px] lg:flex-initial"
                                >
                                  Edit
                                </Button>
                                <Button
                                  variant="secondary"
                                  aria-label={`Delete ${book.title}`}
                                  onClick={() => onRequestDelete(book)}
                                  className="flex-1 px-[14px] py-[10px] lg:flex-initial"
                                >
                                  Delete
                                </Button>
                              </div>
                            </li>
                          )
                        })}
                      </ul>
                    </div>

                    <Pagination
                      currentPage={paginatedCatalog.currentPage}
                      totalPages={paginatedCatalog.totalPages}
                      tokens={catalogPaginationTokens}
                      onPageChange={handleCatalogPageChange}
                    />
                  </>
                )}
              </div>
            )}
          </>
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
