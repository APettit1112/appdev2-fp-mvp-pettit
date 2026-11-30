import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function Navigation() {
  const { isAuthenticated, logout, user } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <nav className="app-nav" aria-label="Main navigation">
      <h1 className="app-nav-title">Softball Board Stats</h1>
      <ul className="app-nav-list">
        <li>
          <NavLink className="app-nav-link" to="/dashboard">
            Dashboard
          </NavLink>
        </li>
        <li>
          <NavLink className="app-nav-link" to="/roster">
            Roster
          </NavLink>
        </li>
        <li>
          <NavLink className="app-nav-link" to="/messages">
            Messages
          </NavLink>
        </li>
        {isAuthenticated ? (
          <>
            <li className="app-nav-user">Signed in as {user.username}</li>
            <li>
              <button
                className="app-nav-link app-nav-button"
                onClick={handleLogout}
                type="button"
              >
                Log out
              </button>
            </li>
          </>
        ) : (
          <>
            <li>
              <NavLink className="app-nav-link" to="/login">
                Log in
              </NavLink>
            </li>
            <li>
              <Link className="app-nav-link" to="/register">
                Register
              </Link>
            </li>
          </>
        )}
      </ul>
    </nav>
  )
}

export default Navigation
