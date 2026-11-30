import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.jsx'
import PlayerCard from '../components/PlayerCard.jsx'
import WeatherCard from '../components/WeatherCard.jsx'
import { getCurrentWeather } from '../utilities/weatherApi.js'

vi.mock('../utilities/weatherApi.js', () => ({
  getCurrentWeather: vi.fn(),
}))

const sampleWeather = {
  temperature_2m: 22,
  apparent_temperature: 21,
  relative_humidity_2m: 55,
  wind_speed_10m: 8,
  weather_code: 1,
}

function renderAtPath(path, authenticated = true) {
  if (authenticated) {
    const token = 'mock_jwt_token_test'
    localStorage.setItem('authToken', token)
    localStorage.setItem(
      'user',
      JSON.stringify({
        username: 'test-user',
        role: 'regular',
        token,
        expiresAt: Date.now() + 60 * 60 * 1000,
      }),
    )
  }
  window.history.replaceState({}, '', path)
  return render(<App />)
}

beforeEach(() => {
  localStorage.clear()
  vi.mocked(getCurrentWeather).mockResolvedValue(sampleWeather)
})

describe('authentication', () => {
  it('registers an account, logs in, and reaches the protected dashboard', async () => {
    renderAtPath('/register', false)

    fireEvent.change(screen.getByRole('textbox', { name: 'Username' }), {
      target: { value: 'riley' },
    })
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'softball123' },
    })
    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: 'softball123' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Register' }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Your account has been created',
    )
    const storedAccount = JSON.parse(
      localStorage.getItem('registeredUser_riley'),
    )
    expect(storedAccount.password).toBeUndefined()
    expect(storedAccount.passwordHash).toBeTruthy()
    expect(storedAccount.passwordSalt).toBeTruthy()

    fireEvent.click(screen.getAllByRole('link', { name: 'Log in' })[1])
    fireEvent.change(screen.getByRole('textbox', { name: 'Username' }), {
      target: { value: 'riley' },
    })
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'softball123' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Welcome, riley')
    expect(localStorage.getItem('authToken')).toMatch(/^mock_jwt_token_/)
    expect(JSON.parse(localStorage.getItem('user')).expiresAt).toBeGreaterThan(
      Date.now(),
    )

    fireEvent.click(screen.getByRole('link', { name: 'Dashboard' }))
    expect(await screen.findByText('Team overview')).toBeVisible()
  })

  it('rejects invalid credentials with an error message', async () => {
    localStorage.setItem(
      'registeredUser_riley',
      JSON.stringify({ username: 'riley', password: 'secret12', role: 'regular' }),
    )
    renderAtPath('/login', false)

    fireEvent.change(screen.getByRole('textbox', { name: 'Username' }), {
      target: { value: 'riley' },
    })
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'wrong-password' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid username or password',
    )
    expect(localStorage.getItem('authToken')).toBeNull()
  })

  it('redirects unauthenticated visitors away from the protected dashboard', () => {
    renderAtPath('/dashboard', false)

    expect(screen.getByRole('heading', { name: 'Log in' })).toBeVisible()
    expect(window.location.pathname).toBe('/login')
  })

  it('restores a valid session and clears an expired session', () => {
    const token = 'mock_jwt_token_persisted'
    localStorage.setItem('authToken', token)
    localStorage.setItem(
      'user',
      JSON.stringify({
        username: 'persisted',
        role: 'regular',
        token,
        expiresAt: Date.now() + 60 * 60 * 1000,
      }),
    )
    renderAtPath('/dashboard', false)

    expect(screen.getByText('Team overview')).toBeVisible()
  })

  it('clears expired sessions and redirects to login', () => {
    const token = 'mock_jwt_token_expired'
    localStorage.setItem('authToken', token)
    localStorage.setItem(
      'user',
      JSON.stringify({
        username: 'expired',
        role: 'regular',
        token,
        expiresAt: Date.now() - 1,
      }),
    )
    renderAtPath('/dashboard', false)

    expect(screen.getByRole('heading', { name: 'Log in' })).toBeVisible()
    expect(localStorage.getItem('authToken')).toBeNull()
    expect(localStorage.getItem('user')).toBeNull()
  })

  it('clears the session and redirects to login when logging out', () => {
    renderAtPath('/dashboard')

    fireEvent.click(screen.getByRole('button', { name: 'Log out' }))

    expect(screen.getByRole('heading', { name: 'Log in' })).toBeVisible()
    expect(localStorage.getItem('authToken')).toBeNull()
    expect(localStorage.getItem('user')).toBeNull()
  })
})

describe('PlayerCard', () => {
  it('renders the player and links to their profile', () => {
    const player = {
      id: '1',
      name: 'Anslie Pettit',
      position: 'Pitcher',
    }

    render(
      <MemoryRouter>
        <PlayerCard player={player} />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Anslie Pettit' })).toBeVisible()
    expect(screen.getByRole('link')).toHaveAttribute('href', '/players/1')
    expect(screen.getByText('Pitcher')).toBeVisible()
  })
})

describe('roster and navigation', () => {
  it('filters roster players and links each card to its profile', () => {
    renderAtPath('/roster')

    expect(screen.getByRole('heading', { name: 'Roster' })).toBeVisible()
    expect(screen.getByRole('link', { name: /Anslie Pettit/ })).toHaveAttribute(
      'href',
      '/players/1',
    )

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search players' }), {
      target: { value: 'hallee' },
    })

    expect(screen.getByRole('link', { name: /Hallee Bridge/ })).toBeVisible()
    expect(
      screen.queryByRole('link', { name: /Anslie Pettit/ }),
    ).not.toBeInTheDocument()
  })

  it('adds and removes players from the shared roster', () => {
    renderAtPath('/roster')

    fireEvent.change(screen.getByRole('textbox', { name: 'Player name' }), {
      target: { value: 'Riley Test' },
    })
    fireEvent.change(screen.getByRole('textbox', { name: 'Position' }), {
      target: { value: 'Shortstop' },
    })
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Jersey number' }), {
      target: { value: '24' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Add player' }))

    expect(screen.getByRole('heading', { name: 'Riley Test' })).toBeVisible()
    expect(screen.getByText('5 players on the team')).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'Remove Riley Test' }))

    expect(screen.queryByRole('heading', { name: 'Riley Test' })).not.toBeInTheDocument()
    expect(screen.getByText('4 players on the team')).toBeVisible()
  })

  it('navigates between main pages and opens a conversation', () => {
    renderAtPath('/dashboard')

    fireEvent.click(screen.getByRole('link', { name: 'Roster' }))
    expect(screen.getByRole('heading', { name: 'Roster' })).toBeVisible()

    fireEvent.click(screen.getByRole('link', { name: 'Messages' }))
    expect(screen.getByRole('link', { name: /Team Chat/ })).toBeVisible()

    fireEvent.click(screen.getByRole('link', { name: /Team Chat/ }))
    expect(
      screen.getByText('Practice starts at 5 PM today.'),
    ).toBeVisible()
  })

  it('shows a not found page for an unknown route', () => {
    renderAtPath('/unknown')

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Go to dashboard' })).toHaveAttribute(
      'href',
      '/dashboard',
    )
  })
})

describe('player statistics', () => {
  it('updates stats in shared team state and the dashboard summary', () => {
    renderAtPath('/players/1')

    fireEvent.change(screen.getByRole('spinbutton', { name: 'Games played' }), {
      target: { value: '8' },
    })
    fireEvent.change(screen.getByRole('spinbutton', { name: 'At bats' }), {
      target: { value: '20' },
    })
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Hits' }), {
      target: { value: '7' },
    })
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Home runs' }), {
      target: { value: '2' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save statistics' }))

    expect(screen.getByRole('status')).toHaveTextContent(
      'Season statistics updated',
    )
    fireEvent.click(screen.getByRole('link', { name: 'Dashboard' }))

    expect(screen.getByRole('heading', { name: 'Hits' })).toBeVisible()
    expect(screen.getAllByText('7')).toHaveLength(1)
    expect(screen.getAllByText('2')).toHaveLength(1)
  })
})

describe('weather card', () => {
  it('shows a loading state then displays current weather', async () => {
    let finishRequest
    vi.mocked(getCurrentWeather).mockReturnValue(
      new Promise((resolve) => {
        finishRequest = resolve
      }),
    )

    render(<WeatherCard />)

    expect(screen.getByRole('status')).toHaveTextContent(
      'Loading current weather',
    )
    finishRequest(sampleWeather)

    expect(await screen.findByText('22°C')).toBeVisible()
    expect(screen.getByText('Mainly clear')).toBeVisible()
  })

  it('shows an error when the weather request fails', async () => {
    vi.mocked(getCurrentWeather).mockRejectedValue(new Error('Network error'))

    render(<WeatherCard />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Weather information is unavailable',
    )
  })
})

describe('conversation form', () => {
  it('adds a message to the current conversation', () => {
    renderAtPath('/messages/1')

    fireEvent.change(screen.getByRole('textbox', { name: 'Write a message' }), {
      target: { value: 'See you at practice' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))

    expect(screen.getByText('See you at practice')).toBeVisible()
  })

  it('renders user-entered messages as text rather than executable markup', () => {
    renderAtPath('/messages/1')
    const payload = '<img src=x onerror=alert(1)>'

    fireEvent.change(screen.getByRole('textbox', { name: 'Write a message' }), {
      target: { value: payload },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))

    expect(screen.getByText(payload)).toBeVisible()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
})
