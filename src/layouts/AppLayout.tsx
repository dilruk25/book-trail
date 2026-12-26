import { useEffect } from 'react'
import { Outlet, useLocation, useMatch, useNavigationType } from 'react-router'
import Footer from '../components/layout/Footer.tsx'
import Navbar from '../components/layout/Navbar.tsx'

const AppLayout = () => {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()
  const isHomeMatch = Boolean(useMatch({ path: '/', end: true }))
  const isCatalogMatch = Boolean(useMatch('/books'))
  const isBookDetailsMatch = Boolean(useMatch('/books/:id'))
  const isFullBleedRoute = isHomeMatch || isCatalogMatch || isBookDetailsMatch

  useEffect(() => {
    if (navigationType !== 'POP') {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }, [pathname, navigationType])

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-background)] text-[var(--color-text)]">
      <header>
        <Navbar />
      </header>

      <main className="w-full flex-1">
        {isFullBleedRoute ? (
          <Outlet />
        ) : (
          <div className="mx-auto w-full max-w-[1440px] px-[24px] py-8 md:px-[40px] lg:px-[64px] xl:px-[96px]">
            <Outlet />
          </div>
        )}
      </main>

      <footer>
        <Footer />
      </footer>
    </div>
  )
}

export default AppLayout
