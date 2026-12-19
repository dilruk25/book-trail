import { Route, Routes } from 'react-router'
import { GuestRoute, ProtectedRoute } from './components/auth/ProtectedRoute.tsx'
import AppLayout from './layouts/AppLayout.tsx'
import AboutPage from './pages/AboutPage.tsx'
import AdminDashboardPage from './pages/AdminDashboardPage.tsx'
import BookDetailsPage from './pages/BookDetailsPage.tsx'
import BookListPage from './pages/BookListPage.tsx'
import HomePage from './pages/HomePage.tsx'
import LoginPage from './pages/LoginPage.tsx'
import MyLoansPage from './pages/MyLoansPage.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'
import RegisterPage from './pages/RegisterPage.tsx'

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route
          path="register"
          element={
            <GuestRoute>
              <RegisterPage />
            </GuestRoute>
          }
        />
        <Route
          path="login"
          element={
            <GuestRoute>
              <LoginPage />
            </GuestRoute>
          }
        />
        <Route path="books" element={<BookListPage />} />
        <Route path="books/:id" element={<BookDetailsPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route
          path="loans"
          element={
            <ProtectedRoute>
              <MyLoansPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
