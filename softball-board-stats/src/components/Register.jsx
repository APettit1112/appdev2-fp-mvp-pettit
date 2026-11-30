import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function Register() {
  const { register } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    setIsSubmitting(true)

    try {
      await register(username.trim(), password, confirmPassword)
      setSuccessMessage('Your account has been created. You can now log in.')
      setUsername('')
      setPassword('')
      setConfirmPassword('')
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="register-heading">
        <h1 id="register-heading">Create an account</h1>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Username
            <input
              autoComplete="username"
              minLength="3"
              maxLength="50"
              pattern="[A-Za-z0-9_-]+"
              onChange={(event) => setUsername(event.target.value)}
              required
              title="Use 3-50 letters, numbers, underscores, or hyphens."
              value={username}
            />
          </label>
          <label>
            Password
            <input
              autoComplete="new-password"
              minLength="6"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          <label>
            Confirm password
            <input
              autoComplete="new-password"
              minLength="6"
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              type="password"
              value={confirmPassword}
            />
          </label>
          {errorMessage && <p role="alert">{errorMessage}</p>}
          {successMessage && <p role="status">{successMessage}</p>}
          <button
            className="auth-submit-button"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? 'Registering...' : 'Register'}
          </button>
          <p>
            Already registered? <Link to="/login">Log in</Link>
          </p>
        </form>
      </section>
    </main>
  )
}

export default Register
