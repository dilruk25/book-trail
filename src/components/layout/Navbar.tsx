import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import bookGlyph from '../../assets/icons/book-glyph.svg'
import menuGlyph from '../../assets/icons/menu-glyph.svg'
import moonGlyph from '../../assets/icons/moon-glyph.svg'
import searchGlyph from '../../assets/icons/search-glyph.svg'
import { useThemeStore } from '../../stores/useThemeStore.ts'

const Navbar = () => {
  const navigate = useNavigate()
  const theme = useThemeStore((state) => state.theme)
  const toggleTheme = useThemeStore((state) => state.toggleTheme)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const closeMenu = () => setIsMenuOpen(false)

  const handleSearchClick = () => {
    closeMenu()
    const searchInput = document.getElementById('book-search-input')
    if (searchInput instanceof HTMLInputElement) {
      searchInput.focus()
      return
    }
    navigate('/books', { state: { focusSearch: true } })
  }

  return (
    <div className="w-full border-b border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="mx-auto flex w-full max-w-[1440px] items-center gap-[4px] px-[24px] py-[12px] lg:min-h-[100px] lg:gap-[32px] lg:px-[64px] lg:py-[20px] xl:px-[96px]">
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
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive
                ? 'text-[var(--color-text)] transition hover:text-[var(--color-accent)]'
                : 'transition hover:text-[var(--color-accent)]'
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/books"
            className={({ isActive }) =>
              isActive
                ? 'text-[var(--color-text)] transition hover:text-[var(--color-accent)]'
                : 'transition hover:text-[var(--color-accent)]'
            }
          >
            Explore books
          </NavLink>
          <Link to="/" className="transition hover:text-[var(--color-accent)]">
            About
          </Link>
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
            <NavLink
              to="/"
              end
              onClick={closeMenu}
              className={({ isActive }) =>
                isActive
                  ? 'text-[var(--color-text)] transition hover:text-[var(--color-accent)]'
                  : 'transition hover:text-[var(--color-accent)]'
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/books"
              onClick={closeMenu}
              className={({ isActive }) =>
                isActive
                  ? 'text-[var(--color-text)] transition hover:text-[var(--color-accent)]'
                  : 'transition hover:text-[var(--color-accent)]'
              }
            >
              Explore books
            </NavLink>
            <Link
              to="/"
              onClick={closeMenu}
              className="transition hover:text-[var(--color-accent)]"
            >
              About
            </Link>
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
          </div>
        </div>
      )}
    </div>
  )
}

export default Navbar
