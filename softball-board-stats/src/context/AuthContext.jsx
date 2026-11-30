import PropTypes from 'prop-types'
import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)
const AUTH_TOKEN_KEY = 'authToken'
const USER_SESSION_KEY = 'user'
const SESSION_DURATION_MS = 60 * 60 * 1000
const PASSWORD_HASH_ITERATIONS = 210000

function encodeBase64(bytes) {
  return btoa(String.fromCharCode(...bytes))
}

function decodeBase64(value) {
  return Uint8Array.from(atob(value), (character) => character.charCodeAt(0))
}

async function hashPassword(password, salt) {
  const cryptoApi = globalThis.crypto
  if (!cryptoApi?.subtle) {
    throw new Error('Secure password hashing is unavailable in this browser.')
  }
  const passwordSalt = salt ?? cryptoApi.getRandomValues(new Uint8Array(16))

  const key = await cryptoApi.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const derivedBits = await cryptoApi.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: passwordSalt,
      iterations: PASSWORD_HASH_ITERATIONS,
      hash: 'SHA-256',
    },
    key,
    256,
  )

  return {
    salt: encodeBase64(passwordSalt),
    hash: encodeBase64(new Uint8Array(derivedBits)),
  }
}

async function verifyPassword(password, account) {
  if (typeof account.passwordHash === 'string' &&
      typeof account.passwordSalt === 'string') {
    try {
      const { hash } = await hashPassword(
        password,
        decodeBase64(account.passwordSalt),
      )
      return hash === account.passwordHash
    } catch {
      return false
    }
  }

  if (typeof account.password === 'string' && account.password === password) {
    const credentials = await hashPassword(password)
    delete account.password
    account.passwordHash = credentials.hash
    account.passwordSalt = credentials.salt
    localStorage.setItem(
      `registeredUser_${account.username.toLowerCase()}`,
      JSON.stringify(account),
    )
    return true
  }

  return false
}

function clearStoredSession() {
  localStorage.removeItem(AUTH_TOKEN_KEY)
  localStorage.removeItem(USER_SESSION_KEY)
}

function readStoredUser() {
  const authToken = localStorage.getItem(AUTH_TOKEN_KEY)
  const savedUser = localStorage.getItem(USER_SESSION_KEY)

  if (!authToken || !savedUser) {
    clearStoredSession()
    return null
  }

  let user
  try {
    user = JSON.parse(savedUser)
  } catch {
    clearStoredSession()
    return null
  }

  if (
    typeof user?.username !== 'string' ||
    typeof user?.role !== 'string' ||
    user.token !== authToken ||
    !Number.isFinite(user.expiresAt) ||
    user.expiresAt <= Date.now() ||
    !authToken.startsWith('mock_jwt_token_')
  ) {
    clearStoredSession()
    return null
  }

  return user
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)

  useEffect(() => {
    if (!user) {
      return undefined
    }

    const timeoutId = window.setTimeout(
      () => {
        clearStoredSession()
        setUser(null)
      },
      Math.max(0, user.expiresAt - Date.now()),
    )

    return () => window.clearTimeout(timeoutId)
  }, [user])

  useEffect(() => {
    function syncSession(event) {
      if (event.key === AUTH_TOKEN_KEY || event.key === USER_SESSION_KEY) {
        setUser(readStoredUser())
      }
    }

    window.addEventListener('storage', syncSession)
    return () => window.removeEventListener('storage', syncSession)
  }, [])

  async function register(username, password, confirmPassword) {
    const normalizedUsername = username.trim()

    if (!normalizedUsername || !password || !confirmPassword) {
      throw new Error('Please complete all required fields.')
    }

    if (normalizedUsername.length < 3 || normalizedUsername.length > 50) {
      throw new Error('Username must be between 3 and 50 characters.')
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(normalizedUsername)) {
      throw new Error(
        'Username can only contain letters, numbers, underscores, and hyphens.',
      )
    }

    if (password !== confirmPassword) {
      throw new Error('Passwords do not match.')
    }

    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters.')
    }

    const accountKey = `registeredUser_${normalizedUsername.toLowerCase()}`
    if (localStorage.getItem(accountKey)) {
      throw new Error('An account with that username already exists.')
    }

    const credentials = await hashPassword(password)
    const account = {
      username: normalizedUsername,
      role: 'regular',
      passwordHash: credentials.hash,
      passwordSalt: credentials.salt,
    }
    localStorage.setItem(accountKey, JSON.stringify(account))
    return { username: normalizedUsername, role: account.role }
  }

  async function login(username, password) {
    const normalizedUsername = username.trim()

    if (!normalizedUsername || !password) {
      throw new Error('Username and password are required.')
    }

    const accountKey = `registeredUser_${normalizedUsername.toLowerCase()}`
    const savedAccount = localStorage.getItem(accountKey)
    if (!savedAccount) {
      throw new Error('Invalid username or password.')
    }

    let account
    try {
      account = JSON.parse(savedAccount)
    } catch {
      throw new Error('The saved account is invalid. Please register again.')
    }

    if (
      typeof account?.username !== 'string' ||
      typeof account.role !== 'string' ||
      !(
        (typeof account.password === 'string') ||
        (typeof account.passwordHash === 'string' &&
          typeof account.passwordSalt === 'string')
      )
    ) {
      throw new Error('The saved account is invalid. Please register again.')
    }

    if (
      account.username.toLowerCase() !== normalizedUsername.toLowerCase() ||
      !(await verifyPassword(password, account))
    ) {
      throw new Error('Invalid username or password.')
    }

    const authToken = `mock_jwt_token_${Date.now()}`
    const userData = {
      username: account.username,
      role: account.role,
      token: authToken,
      expiresAt: Date.now() + SESSION_DURATION_MS,
    }

    try {
      localStorage.setItem(AUTH_TOKEN_KEY, authToken)
      localStorage.setItem(USER_SESSION_KEY, JSON.stringify(userData))
    } catch (error) {
      clearStoredSession()
      throw error
    }

    setUser(userData)
    return userData
  }

  function logout() {
    clearStoredSession()
    setUser(null)
  }

  function hasRole(role) {
    return user?.role === role
  }

  const value = {
    user,
    isAuthenticated: user !== null,
    login,
    register,
    logout,
    hasRole,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
}
