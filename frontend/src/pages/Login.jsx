import { useState } from 'react'
import { loginUser } from '../api'

function Login({ onGoToSignup, onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { token, user } = await loginUser(email, password)

      // Save token so other pages can use it for API calls
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))

      // Pass the role up to App.jsx to decide which dashboard to show
      onLogin(user.role)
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
        <h2>Login</h2>

        <form onSubmit={handleSubmit}>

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
            />
          </div>

          {/* Show error message from the API if login fails */}
          {error && <p className="error-msg">{error}</p>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        <p className="switch-text">Not a user?</p>
        <button onClick={onGoToSignup} className="btn-link">Sign Up</button>

      </div>
    </div>
  )
}

export default Login
