import { Suspense, lazy, type ReactNode } from 'react'
import { Route, Routes } from 'react-router'
import { GuestRoute, ProtectedRoute } from './components/auth/ProtectedRoute.tsx'
import Feedback from './components/ui/Feedback.tsx'
import AppLayout from './layouts/AppLayout.tsx'
import BookListPage from './pages/BookListPage.tsx'
import HomePage from './pages/HomePage.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'

const AboutPage = lazy(() => import('./pages/AboutPage.tsx'))
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage.tsx'))
const BookDetailsPage = lazy(() => import('./pages/BookDetailsPage.tsx'))
const LoginPage = lazy(() => import('./pages/LoginPage.tsx'))
const MyLoansPage = lazy(() => import('./pages/MyLoansPage.tsx'))
const RegisterPage = lazy(() => import('./pages/RegisterPage.tsx'))

const RouteFallback = () => (
  <div className="mx-auto min-h-screen w-full max-w-[1440px] px-[24px] py-[36px] md:px-[40px] lg:px-[64px] xl:px-[96px]">
    <Feedback variant="loading" title="Loading page…" message="Preparing your next view." compact />
  </div>
)

const withSuspense = (element: ReactNode) => (
  <Suspense fallback={<RouteFallback />}>{element}</Suspense>
)

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route
          path="register"
          element={withSuspense(
            <GuestRoute>
              <RegisterPage />
            </GuestRoute>,
          )}
        />
        <Route
          path="login"
          element={withSuspense(
            <GuestRoute>
              <LoginPage />
            </GuestRoute>,
          )}
        />
        <Route path="books" element={<BookListPage />} />
        <Route path="books/:id" element={withSuspense(<BookDetailsPage />)} />
        <Route path="about" element={withSuspense(<AboutPage />)} />
        <Route
          path="loans"
          element={withSuspense(
            <ProtectedRoute>
              <MyLoansPage />
            </ProtectedRoute>,
          )}
        />
        <Route
          path="admin/dashboard"
          element={withSuspense(
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboardPage />
            </ProtectedRoute>,
          )}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
