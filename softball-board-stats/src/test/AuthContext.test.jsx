import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { AuthProvider, useAuth } from '../context/AuthContext.jsx'

function AuthProbe() {
  const { hasRole, isAuthenticated, login, logout, register, user } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [feedback, setFeedback] = useState('')

  async function run(action) {
    setFeedback('')
    try {
      const result = await action()
      setFeedback(result?.username ?? 'Completed')
    } catch (error) {
      setFeedback(error.message)
    }
  }

  return (
    <div>
      <p data-testid="auth-state">{isAuthenticated ? user.username : 'signed out'}</p>
      <p data-testid="role-state">{hasRole('regular') ? 'regular' : 'not regular'}</p>
      <label>
        Username
        <input
          onChange={(event) => setUsername(event.target.value)}
          value={username}
        />
      </label>
      <label>
        Password
        <input
          onChange={(event) => setPassword(event.target.value)}
          value={password}
        />
      </label>
      <label>
        Confirm password
        <input
          onChange={(event) => setConfirmation(event.target.value)}
          value={confirmation}
        />
      </label>
      <button
        onClick={() => run(() => register(username, password, confirmation))}
      >
        Probe register
      </button>
      <button onClick={() => run(() => login(username, password))}>
        Probe login
      </button>
      <button onClick={logout}>Probe logout</button>
      {feedback && <p role="status">{feedback}</p>}
    </div>
  )
}

function renderAuthProbe() {
  return render(
    <AuthProvider>
      <AuthProbe />
    </AuthProvider>,
  )
}

function fillCredentials(username, password, confirmation = password) {
  fireEvent.change(screen.getByLabelText('Username'), {
    target: { value: username },
  })
  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: password },
  })
  fireEvent.change(screen.getByLabelText('Confirm password'), {
    target: { value: confirmation },
  })
}

afterEach(() => {
  localStorage.clear()
})

describe('AuthContext validation and edge cases', () => {
  it.each([
    ['', 'secret12', 'secret12', 'Please complete all required fields.'],
    ['ab', 'secret12', 'secret12', 'Username must be between 3 and 50 characters.'],
    ['bad name', 'secret12', 'secret12', 'Username can only contain'],
    ['riley', 'secret12', 'different', 'Passwords do not match.'],
    ['riley', 'short', 'short', 'Password must be at least 6 characters.'],
  ])('rejects invalid registration data', async (username, password, confirm, message) => {
    renderAuthProbe()
    fillCredentials(username, password, confirm)

    fireEvent.click(screen.getByRole('button', { name: 'Probe register' }))

    expect(await screen.findByRole('status')).toHaveTextContent(message)
    expect(localStorage.getItem('registeredUser_riley')).toBeNull()
  })

  it('rejects duplicate usernames without changing the existing account', async () => {
    renderAuthProbe()
    fillCredentials('Riley', 'secret12')
    fireEvent.click(screen.getByRole('button', { name: 'Probe register' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Riley')

    fillCredentials('riley', 'another12')
    fireEvent.click(screen.getByRole('button', { name: 'Probe register' }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'An account with that username already exists.',
    )
  })

  it('rejects malformed or tampered saved accounts', async () => {
    localStorage.setItem('registeredUser_riley', '{invalid json')
    renderAuthProbe()
    fillCredentials('riley', 'secret12')
    fireEvent.click(screen.getByRole('button', { name: 'Probe login' }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'The saved account is invalid.',
    )

    localStorage.setItem('registeredUser_riley', JSON.stringify({
      username: 'riley',
      role: 'regular',
      passwordHash: 'invalid',
      passwordSalt: 'invalid',
    }))
    fireEvent.click(screen.getByRole('button', { name: 'Probe login' }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Invalid username or password.',
    )
  })

  it('updates role and auth state on login, then clears both on logout', async () => {
    renderAuthProbe()
    fillCredentials('riley', 'secret12')
    fireEvent.click(screen.getByRole('button', { name: 'Probe register' }))
    expect(await screen.findByRole('status')).toHaveTextContent('riley')

    fireEvent.click(screen.getByRole('button', { name: 'Probe login' }))
    expect(await screen.findByTestId('auth-state')).toHaveTextContent('riley')
    expect(screen.getByTestId('role-state')).toHaveTextContent('regular')

    fireEvent.click(screen.getByRole('button', { name: 'Probe logout' }))
    expect(screen.getByTestId('auth-state')).toHaveTextContent('signed out')
    expect(screen.getByTestId('role-state')).toHaveTextContent('not regular')
  })
})
