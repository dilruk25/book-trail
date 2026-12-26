import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import bookGlyph from '../../assets/icons/book-glyph.svg'
import menuGlyph from '../../assets/icons/menu-glyph.svg'
import moonGlyph from '../../assets/icons/moon-glyph.svg'
import searchGlyph from '../../assets/icons/search-glyph.svg'
import { useAuthState } from '../../stores/useAuthStore.ts'
import { useThemeStore } from '../../stores/useThemeStore.ts'
import Dialog from '../ui/Dialog.tsx'

interface NavItem {
  to: string
  label: string
  end?: boolean
  authOnly?: boolean
  adminOnly?: boolean
}

const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Home', end: true },
  { to: '/admin/dashboard', label: 'Dashboard', adminOnly: true },
  { to: '/books', label: 'Explore books' },
  { to: '/loans', label: 'My loans', authOnly: true },
  { to: '/about', label: 'About' },
]

const UserAvatarIcon = () => (
  <svg
    aria-hidden="true"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="shrink-0 text-[var(--color-accent)]"
  >
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
)

const Navbar = () => {
  const navigate = useNavigate()
  const theme = useThemeStore((state) => state.theme)
  const toggleTheme = useThemeStore((state) => state.toggleTheme)
  const { user, isAuthenticated, clearSession } = useAuthState()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false)

  const closeMenu = () => setIsMenuOpen(false)

  const visibleNavItems = NAV_ITEMS.filter(
    (item) => (!item.authOnly || isAuthenticated) && (!item.adminOnly || user?.role === 'admin'),
  )

  const handleSearchClick = () => {
    closeMenu()
    const searchInput = document.getElementById('book-search-input')
    if (searchInput instanceof HTMLInputElement) {
      searchInput.focus()
      return
    }
    navigate('/books', { state: { focusSearch: true } })
  }

  const handleLogoutRequest = () => {
    closeMenu()
    setIsLogoutDialogOpen(true)
  }

  const handleConfirmLogout = () => {
    setIsLogoutDialogOpen(false)
    clearSession()
  }

  const renderNavLinks = (onItemClick?: () => void) => (
    <>
      {visibleNavItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onItemClick}
          className={({ isActive }) =>
            isActive
              ? 'inline-flex min-h-[44px] items-center text-[var(--color-text)] transition hover:text-[var(--color-accent)]'
              : 'inline-flex min-h-[44px] items-center transition hover:text-[var(--color-accent)]'
          }
        >
          {item.label}
        </NavLink>
      ))}
    </>
  )

  return (
    <div className="w-full border-b border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="mx-auto flex w-full max-w-[1440px] items-center gap-[4px] px-[24px] py-[12px] lg:min-h-[100px] lg:gap-[24px] lg:px-[64px] xl:gap-[32px] xl:px-[96px]">
        <Link
          to="/"
          onClick={closeMenu}
          className="flex flex-1 items-center gap-[10px] lg:flex-initial"
        >
          <img
            src={bookGlyph}
            alt=""
            width={24}
            height={24}
            className="icon-adaptive size-6 shrink-0"
          />
          <span className="font-serif text-[26px] leading-[1.45] font-medium text-[var(--color-accent)]">
            BookTrail
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden flex-1 items-center gap-[28px] text-[14px] leading-[1.45] font-medium text-[var(--color-muted)] lg:flex"
        >
          {renderNavLinks()}
        </nav>

        <button
          type="button"
          aria-label="Search books"
          onClick={handleSearchClick}
          className="hidden cursor-pointer p-[12px] lg:inline-flex"
        >
          <img
            src={searchGlyph}
            alt=""
            width={24}
            height={24}
            className="icon-adaptive size-6 shrink-0"
          />
        </button>

        <button
          type="button"
          aria-label="Toggle dark mode"
          aria-pressed={theme === 'dark'}
          onClick={toggleTheme}
          className="inline-flex shrink-0 cursor-pointer p-[12px]"
        >
          <img
            src={moonGlyph}
            alt=""
            width={24}
            height={24}
            className="icon-adaptive size-6 shrink-0"
          />
        </button>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-nav-menu"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          className="inline-flex shrink-0 cursor-pointer p-[12px] lg:hidden"
        >
          <img
            src={menuGlyph}
            alt=""
            width={24}
            height={24}
            className="icon-adaptive size-6 shrink-0"
          />
        </button>

        {isAuthenticated && user ? (
          <div className="hidden items-center gap-[12px] lg:flex">
            <div
              role="group"
              aria-label="Signed-in member"
              className="inline-flex min-h-[44px] items-center gap-[8px] rounded-[40px] bg-[var(--color-tint)] px-[14px] py-[8px] text-[13px] leading-[1.4] font-medium text-[var(--color-text)]"
            >
              <UserAvatarIcon />
              <span className="max-w-[160px] truncate">{user.name}</span>
              {user.role === 'admin' && (
                <span className="rounded-[20px] bg-[var(--color-accent)] px-[8px] py-[2px] text-[11px] font-semibold text-[var(--color-on-accent)]">
                  Admin
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleLogoutRequest}
              className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[18px] py-[12px] text-[14px] leading-[1.45] font-semibold whitespace-nowrap text-[var(--color-accent)] transition hover:bg-[var(--color-tint)]/50"
            >
              Log out
            </button>
          </div>
        ) : (
          <>
            <Link
              to="/login"
              className="hidden text-[14px] leading-[1.45] font-medium whitespace-nowrap text-[var(--color-accent)] hover:underline lg:inline"
            >
              Log in
            </Link>

            <Link
              to="/register"
              className="hidden min-h-[48px] items-center justify-center rounded-[8px] bg-[var(--color-accent)] px-[22px] py-[13px] text-[14px] leading-[1.45] font-semibold whitespace-nowrap text-[var(--color-on-accent)] transition hover:opacity-95 lg:inline-flex"
            >
              Join the library
            </Link>
          </>
        )}
      </div>

      {isMenuOpen && (
        <div
          id="mobile-nav-menu"
          className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-[24px] py-[20px] lg:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-[16px] text-[15px] leading-[1.45] font-medium text-[var(--color-muted)]"
          >
            {renderNavLinks(closeMenu)}
          </nav>

          <div className="mt-[20px] flex flex-col gap-[12px] border-t border-[var(--color-border)] pt-[20px]">
            <button
              type="button"
              onClick={handleSearchClick}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-[10px] text-left text-[14px] font-medium text-[var(--color-text)] hover:text-[var(--color-accent)]"
            >
              <img
                src={searchGlyph}
                alt=""
                width={20}
                height={20}
                className="icon-adaptive size-5 shrink-0"
              />
              <span>Search books</span>
            </button>

            {isAuthenticated && user ? (
              <>
                <div
                  role="group"
                  aria-label="Signed-in member"
                  className="flex items-center justify-between gap-[10px] rounded-[10px] bg-[var(--color-tint)] px-[14px] py-[10px]"
                >
                  <div className="flex min-w-0 items-center gap-[8px]">
                    <UserAvatarIcon />
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-[var(--color-text)]">
                        {user.name}
                      </p>
                      <p className="truncate text-[12px] text-[var(--color-muted)]">{user.email}</p>
                    </div>
                  </div>
                  {user.role === 'admin' && (
                    <span className="shrink-0 rounded-[20px] bg-[var(--color-accent)] px-[8px] py-[2px] text-[11px] font-semibold text-[var(--color-on-accent)]">
                      Admin
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleLogoutRequest}
                  className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-[22px] py-[13px] text-[14px] leading-[1.45] font-semibold text-[var(--color-accent)] transition hover:bg-[var(--color-tint)]/50"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="inline-flex min-h-[44px] items-center text-[14px] font-medium text-[var(--color-accent)] hover:underline"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[8px] bg-[var(--color-accent)] px-[22px] py-[13px] text-[14px] leading-[1.45] font-semibold text-[var(--color-on-accent)] transition hover:opacity-95"
                >
                  Join the library
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      <Dialog
        open={isLogoutDialogOpen}
        title="Log out?"
        description="Are you sure you want to log out? You can sign back in anytime."
        confirmLabel="Log out"
        cancelLabel="Cancel"
        onConfirm={handleConfirmLogout}
        onClose={() => setIsLogoutDialogOpen(false)}
      />
    </div>
  )
}

export default Navbar
