import { useState } from 'react'
import Login from './pages/Login'
import Signup from './pages/Signup'
import StudentDashboard from './pages/StudentDashboard'
import InstructorDashboard from './pages/InstructorDashboard'
import AdminDashboard from './pages/admin/AdminDashboard'
import './App.css'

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
    <>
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
    </>
  )
}

export default App
