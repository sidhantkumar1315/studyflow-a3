import { useState } from 'react'
import { signupUser } from '../api'

const ROLES = ['Student', 'Instructor', 'Admin']

function Signup({ onGoToLogin }) {
  const [role, setRole] = useState('Student')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await signupUser(fullName, email, password, role)
      // After signup, send them to login to sign in with their new account
      onGoToLogin()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <div className="card">

        <h1 className="logo">Study Flow</h1>
        <h2>Create account</h2>
        <p className="subtitle">Choose how you will use StudyFlow</p>

        <form onSubmit={handleSubmit}>

          <div className="role-section">
            <label>Role</label>
            <div className="role-buttons">
              {ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`role-btn ${r.toLowerCase()} ${role === r ? 'active' : ''}`}
                  onClick={() => setRole(r)}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>

          {/* Show error from the API if signup fails */}
          {error && <p className="error-msg">{error}</p>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>

        </form>

        <p className="switch-text">Already a user?</p>
        <button onClick={onGoToLogin} className="btn-link">Log In</button>

      </div>
    </div>
  )
}

export default Signup
