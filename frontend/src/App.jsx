import { useState, lazy, Suspense } from 'react'
import './App.css'

// Client optimization #1: lazy loading (code splitting).
// Each page is imported with lazy(), so Vite builds it as a SEPARATE file that the browser downloads only when that page is actually shown — instead of
// packing all five pages into one big bundle the user downloads up front.
const Login = lazy(() => import('./pages/Login'))
const Signup = lazy(() => import('./pages/Signup'))
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'))
const InstructorDashboard = lazy(() => import('./pages/InstructorDashboard'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))

function App() {
  const [page, setPage] = useState('login')

  // Called after a successful login — routes to the right dashboard based on role
  function handleLogin(role) {
    if (role === 'INSTRUCTOR') setPage('instructor-dashboard')
    else if (role === 'ADMIN') setPage('admin-dashboard')
    else setPage('student-dashboard') // default to student
  }

  function handleLogout() {
    // Clear stored credentials and go back to login
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setPage('login')
  }

  return (
    // Suspense shows a small fallback while a lazy page's chunk is downloading
    <Suspense fallback={<p style={{ padding: 24 }}>Loading…</p>}>
      {page === 'login' && (
        <Login onGoToSignup={() => setPage('signup')} onLogin={handleLogin} />
      )}
      {page === 'signup' && (
        <Signup onGoToLogin={() => setPage('login')} />
      )}
      {page === 'student-dashboard' && (
        <StudentDashboard onLogout={handleLogout} />
      )}
      {page === 'instructor-dashboard' && (
        <InstructorDashboard onLogout={handleLogout} />
      )}
      {page === 'admin-dashboard' && (
        <AdminDashboard onLogout={handleLogout} />
      )}
    </Suspense>
  )
}

export default App
