import { useMemo, useState } from 'react'
import Button from '../../../components/ui/Button.tsx'
import Feedback from '../../../components/ui/Feedback.tsx'
import FilterSelect, { type FilterSelectOption } from '../../../components/ui/FilterSelect.tsx'
import Pagination from '../../../components/ui/Pagination.tsx'
import SearchBox from '../../../components/ui/SearchBox.tsx'
import {
  MAX_ACTIVE_LOANS,
  formatLoanDisplayDate,
  getActiveLoansForUser,
} from '../../../services/loanService.ts'
import { filterMembers } from '../../../services/memberService.ts'
import { getPaginationTokens, paginateItems } from '../../../services/paginationService.ts'
import { scrollToTarget } from '../../../services/scrollService.ts'
import type { LoanRecord } from '../../../types/loan.ts'
import type {
  MemberActivityRecord,
  MemberRoleFilter,
  MemberSessionFilter,
  MemberStatusFilter,
} from '../../../types/member.ts'

export interface AdminMembersSectionProps {
  members: MemberActivityRecord[]
  loans: LoanRecord[]
  currentUserId?: string
  isLoading: boolean
  isError: boolean
  errorMessage: string
  onRetry: () => void
}

const STATUS_OPTIONS: readonly FilterSelectOption<MemberStatusFilter>[] = [
  { value: 'all', label: 'Status: All' },
  { value: 'active', label: 'Status: Active' },
  { value: 'inactive', label: 'Status: Inactive' },
]

const ROLE_OPTIONS: readonly FilterSelectOption<MemberRoleFilter>[] = [
  { value: 'all', label: 'Role: All' },
  { value: 'member', label: 'Role: Member' },
  { value: 'admin', label: 'Role: Admin' },
]

const SESSION_OPTIONS: readonly FilterSelectOption<MemberSessionFilter>[] = [
  { value: 'all', label: 'Session: All' },
  { value: 'signed-in', label: 'Session: Signed in' },
  { value: 'not-signed-in', label: 'Session: Not signed in' },
]

const ADMIN_MEMBERS_PAGE_SIZE = 10

const MEMBER_ROW_GRID_CLASSES =
  'lg:grid lg:grid-cols-[minmax(0,2fr)_110px_140px_130px_110px_minmax(0,1.2fr)] lg:items-center lg:gap-[16px]'

const AdminMembersSection = ({
  members,
  loans,
  currentUserId,
  isLoading,
  isError,
  errorMessage,
  onRetry,
}: AdminMembersSectionProps) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<MemberStatusFilter>('all')
  const [roleFilter, setRoleFilter] = useState<MemberRoleFilter>('all')
  const [sessionFilter, setSessionFilter] = useState<MemberSessionFilter>('all')
  const [currentPage, setCurrentPage] = useState(1)

  const filteredMembers = useMemo(
    () =>
      filterMembers(
        members,
        {
          searchQuery,
          status: statusFilter,
          role: roleFilter,
          session: sessionFilter,
        },
        currentUserId,
      ),
    [members, searchQuery, statusFilter, roleFilter, sessionFilter, currentUserId],
  )

  const paginatedMembers = useMemo(
    () => paginateItems(filteredMembers, currentPage, ADMIN_MEMBERS_PAGE_SIZE),
    [filteredMembers, currentPage],
  )
  const paginationTokens = useMemo(
    () => getPaginationTokens(paginatedMembers.currentPage, paginatedMembers.totalPages),
    [paginatedMembers.currentPage, paginatedMembers.totalPages],
  )

  const signedInSessionCount = members.filter((member) => member.id === currentUserId).length

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }

  const handleStatusChange = (value: MemberStatusFilter) => {
    setStatusFilter(value)
    setCurrentPage(1)
  }

  const handleRoleChange = (value: MemberRoleFilter) => {
    setRoleFilter(value)
    setCurrentPage(1)
  }

  const handleSessionChange = (value: MemberSessionFilter) => {
    setSessionFilter(value)
    setCurrentPage(1)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    if (page !== paginatedMembers.currentPage) {
      scrollToTarget('admin-panel-members')
    }
  }

  const resetFilters = () => {
    setSearchQuery('')
    setStatusFilter('all')
    setRoleFilter('all')
    setSessionFilter('all')
    setCurrentPage(1)
  }

  if (isLoading) {
    return (
      <Feedback variant="loading" title="Loading members…" message="Getting the member list." />
    )
  }

  if (isError) {
    return (
      <Feedback
        variant="error"
        title="Could not load members"
        message={errorMessage}
        action={
          <Button variant="secondary" onClick={onRetry}>
            Try again
          </Button>
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-[20px]">
      <section
        aria-label="Search and filter members"
        className="flex flex-col gap-[24px] rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[20px] md:p-[24px]"
      >
        <div className="flex flex-col gap-[4px]">
          <h2 className="font-serif text-[24px] leading-[1.3] font-normal text-[var(--color-text)]">
            Members
          </h2>
          <p className="text-[14px] text-[var(--color-muted)]">
            {members.length} total members · {signedInSessionCount} currently signed in
          </p>
        </div>

        <SearchBox
          id="member-search-input"
          value={searchQuery}
          onChange={handleSearchChange}
          onSubmit={() => setCurrentPage(1)}
          placeholder="Search by name, email, or ID"
          ariaLabel="Search members by name, email, or ID"
          submitLabel="Search"
        />

        <div className="flex flex-col gap-[16px] md:flex-row md:flex-wrap md:items-center">
          <FilterSelect
            label="Filter members by status"
            value={statusFilter}
            options={STATUS_OPTIONS}
            onChange={handleStatusChange}
          />

          <FilterSelect
            label="Filter members by role"
            value={roleFilter}
            options={ROLE_OPTIONS}
            onChange={handleRoleChange}
          />

          <FilterSelect
            label="Filter members by session"
            value={sessionFilter}
            options={SESSION_OPTIONS}
            onChange={handleSessionChange}
          />
        </div>
      </section>

      <p className="text-[14px] leading-[1.55] text-[var(--color-muted)]">
        {filteredMembers.length > 0
          ? `Showing ${paginatedMembers.startIndex}–${paginatedMembers.endIndex} of ${filteredMembers.length.toLocaleString()} members`
          : `Showing 0 of ${members.length.toLocaleString()} members`}
      </p>

      {filteredMembers.length === 0 ? (
        <Feedback
          variant="empty"
          title="No matching members"
          message="No members match those filters."
          action={
            <Button variant="secondary" onClick={resetFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="lg:overflow-hidden lg:rounded-[16px] lg:border lg:border-[var(--color-border)] lg:bg-[var(--color-surface)]">
            <div
              aria-hidden="true"
              className={`hidden border-b border-[var(--color-border)] bg-[var(--color-tint)]/50 px-[20px] py-[14px] text-[12px] font-semibold tracking-[0.06em] text-[var(--color-muted)] uppercase ${MEMBER_ROW_GRID_CLASSES}`}
            >
              <span>Member</span>
              <span>Role</span>
              <span>Status</span>
              <span>Joined</span>
              <span>Active loans</span>
              <span>Session sign-in</span>
            </div>

            <ul
              aria-label="Library members"
              className="grid grid-cols-1 gap-[16px] md:grid-cols-2 lg:flex lg:flex-col lg:gap-0 lg:divide-y lg:divide-[var(--color-border)]"
            >
              {paginatedMembers.items.map((member) => {
                const isCurrentSession = member.id === currentUserId
                const activeLoansCount = getActiveLoansForUser(loans, member.id).length

                return (
                  <li
                    key={member.id}
                    className={`flex flex-col gap-[10px] rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[20px] transition lg:rounded-none lg:border-0 lg:bg-transparent lg:px-[20px] lg:py-[16px] lg:hover:bg-[var(--color-tint)]/25 ${MEMBER_ROW_GRID_CLASSES}`}
                  >
                    <div className="min-w-0">
                      <h3 className="font-serif text-[19px] leading-[1.35] font-medium text-[var(--color-text)] lg:text-[17px]">
                        {member.name}
                      </h3>
                      <p className="mt-[2px] truncate text-[13px] text-[var(--color-muted)]">
                        {member.username ? `@${member.username} · ` : ''}
                        {member.email} · {member.id}
                      </p>
                    </div>

                    <div>
                      <span className="inline-flex items-center rounded-[40px] border border-[var(--color-border)] bg-[var(--color-tint)] px-[10px] py-[4px] text-[12px] font-medium text-[var(--color-text)] capitalize">
                        {member.role}
                      </span>
                    </div>

                    <div>
                      <span
                        className={[
                          'inline-flex items-center rounded-[40px] px-[10px] py-[4px] text-[12px] font-semibold',
                          isCurrentSession
                            ? 'bg-[var(--color-accent)] text-[var(--color-on-accent)]'
                            : member.status === 'active'
                              ? 'bg-[var(--color-tint)] text-[var(--color-accent)]'
                              : 'border border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-muted)]',
                        ].join(' ')}
                      >
                        {isCurrentSession
                          ? 'Signed in'
                          : member.status === 'active'
                            ? 'Active'
                            : 'Inactive'}
                      </span>
                    </div>

                    <p className="text-[13px] text-[var(--color-muted)]">
                      <span className="font-medium lg:hidden">Joined: </span>
                      {formatLoanDisplayDate(member.joinedAt)}
                    </p>

                    <p className="text-[13px] font-medium text-[var(--color-text)]">
                      <span className="text-[var(--color-muted)] lg:hidden">Active loans: </span>
                      {activeLoansCount} / {MAX_ACTIVE_LOANS}
                    </p>

                    <p className="text-[13px] text-[var(--color-muted)]">
                      {member.lastLoginAt ? (
                        <>
                          <span className="font-medium text-[var(--color-text)]">
                            {member.loginCount} {member.loginCount === 1 ? 'sign-in' : 'sign-ins'}
                          </span>
                          {' · '}
                          {formatLoanDisplayDate(member.lastLoginAt)}
                        </>
                      ) : (
                        'Not signed in yet'
                      )}
                    </p>
                  </li>
                )
              })}
            </ul>
          </div>

          <Pagination
            currentPage={paginatedMembers.currentPage}
            totalPages={paginatedMembers.totalPages}
            tokens={paginationTokens}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  )
}

export default AdminMembersSection
