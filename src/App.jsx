import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import AdminDashboardPage from './pages/AdminDashboardPage'
import ExamPage from './pages/ExamPage'
import HelpPage from './pages/HelpPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import ProfilePage from './pages/ProfilePage'
import QuestionBankPage from './pages/QuestionBankPage'
import ResultPage from './pages/ResultPage'
import SignupPage from './pages/SignupPage'
import StudentDashboardPage from './pages/StudentDashboardPage'
import { getPreferences } from './lib/storage'

function App() {
  useEffect(() => {
    const prefs = getPreferences()
    document.documentElement.setAttribute('data-theme', prefs.theme || 'dark')
  }, [])

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute allowRoles={['student']}>
            <StudentDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/exam/:id"
        element={
          <ProtectedRoute allowRoles={['student']}>
            <ExamPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/result/:id"
        element={
          <ProtectedRoute allowRoles={['student']}>
            <ResultPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowRoles={['admin', 'proctor']}>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/questions"
        element={
          <ProtectedRoute allowRoles={['admin', 'proctor']}>
            <QuestionBankPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute allowRoles={['student', 'admin', 'proctor']}>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/help"
        element={
          <ProtectedRoute allowRoles={['student', 'admin', 'proctor']}>
            <HelpPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
