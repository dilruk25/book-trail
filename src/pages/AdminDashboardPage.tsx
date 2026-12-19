import { Link } from 'react-router'
import { useAuthState } from '../stores/useAuthStore.ts'

const AdminDashboardPage = () => {
  const { user } = useAuthState()

  return (
    <section
      aria-labelledby="admin-dashboard-title"
      className="mx-auto flex w-full max-w-[960px] flex-col gap-[24px] py-[16px] md:py-[32px]"
    >
      <div className="flex flex-col items-start gap-[12px] rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[28px] md:p-[40px]">
        <p className="text-[12px] leading-[1.4] font-semibold tracking-[0.08em] text-[var(--color-accent)] uppercase">
          Librarian workspace
        </p>
        <h1
          id="admin-dashboard-title"
          className="font-serif text-[32px] leading-[1.2] font-normal text-[var(--color-text)] md:text-[40px]"
        >
          Admin Dashboard
        </h1>
        <p className="text-[15px] leading-[1.55] text-[var(--color-muted)]">
          Signed in as{' '}
          <span className="font-medium text-[var(--color-text)]">
            {user?.name ?? 'Administrator'}
          </span>{' '}
          ({user?.email ?? 'admin'}). Catalog creation, editing, and removal controls will be added
          in the Admin CRUD milestone.
        </p>
        <div className="pt-[8px]">
          <Link
            to="/books"
            className="inline-flex min-h-[48px] items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[22px] py-[13px] text-[14px] leading-[1.45] font-semibold text-[var(--color-accent)] transition hover:bg-[var(--color-tint)]/50"
          >
            Browse book catalog
          </Link>
        </div>
      </div>
    </section>
  )
}

export default AdminDashboardPage
