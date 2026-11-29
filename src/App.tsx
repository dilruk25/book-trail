import AppLayout from './layouts/AppLayout.tsx'
import { Route, Routes } from 'react-router'
import HomePage from './pages/HomePage.tsx'
import BookListPage from './pages/BookListPage.tsx'
import BookDetailsPage from './pages/BookDetailsPage.tsx'
import LoginPage from './pages/LoginPage.tsx'
import RegisterPage from './pages/RegisterPage.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'
import AdminDashboardPage from './pages/AdminDashboardPage.tsx'

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="books" element={<BookListPage />} />
        <Route path="books/:id" element={<BookDetailsPage />} />
        <Route path="admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
