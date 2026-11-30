import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTeam } from '../context/TeamContext.jsx'

function PlayerProfile() {
  const { playerId } = useParams()
  // Find the player selected by the URL.
  const { getPlayerById, updatePlayerStats } = useTeam()
  const player = getPlayerById(playerId)
  const [statusMessage, setStatusMessage] = useState('')

  function handleStatsSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const stats = {
      gamesPlayed: Number(formData.get('gamesPlayed')),
      atBats: Number(formData.get('atBats')),
      hits: Number(formData.get('hits')),
      homeRuns: Number(formData.get('homeRuns')),
    }

    if (
      !Object.values(stats).every(
        (value) => Number.isSafeInteger(value) && value >= 0,
      )
    ) {
      setStatusMessage('Enter a non-negative whole number for each statistic.')
      return
    }

    updatePlayerStats(player.id, stats)
    setStatusMessage('Season statistics updated.')
  }

  if (!player) {
    return (
      <main className="player-profile">
        <h1>Player not found</h1>
        <Link to="/roster">Back to roster</Link>
      </main>
    )
  }

  return (
    <main className="player-profile">
      <Link className="player-profile-back" to="/roster">
        Back to roster
      </Link>
      <section className="player-profile-card">
        <p className="dashboard-eyebrow">Player profile</p>
        <h1>{player.name}</h1>
        <p className="player-profile-position">
          #{player.jerseyNumber} · {player.position}
        </p>

        <h2>Season stats</h2>
        <dl className="player-profile-stats">
          <div>
            <dt>Games played</dt>
            <dd>{player.stats.gamesPlayed}</dd>
          </div>
          <div>
            <dt>At bats</dt>
            <dd>{player.stats.atBats}</dd>
          </div>
          <div>
            <dt>Hits</dt>
            <dd>{player.stats.hits}</dd>
          </div>
          <div>
            <dt>Home runs</dt>
            <dd>{player.stats.homeRuns}</dd>
          </div>
        </dl>
        <h2 className="player-profile-edit-heading">Edit season stats</h2>
        <form className="player-profile-stat-form" onSubmit={handleStatsSubmit}>
          <label>
            Games played
            <input
              name="gamesPlayed"
              type="number"
              min="0"
              step="1"
              defaultValue={player.stats.gamesPlayed}
              required
            />
          </label>
          <label>
            At bats
            <input
              name="atBats"
              type="number"
              min="0"
              step="1"
              defaultValue={player.stats.atBats}
              required
            />
          </label>
          <label>
            Hits
            <input
              name="hits"
              type="number"
              min="0"
              step="1"
              defaultValue={player.stats.hits}
              required
            />
          </label>
          <label>
            Home runs
            <input
              name="homeRuns"
              type="number"
              min="0"
              step="1"
              defaultValue={player.stats.homeRuns}
              required
            />
          </label>
          <button className="profile-save-button" type="submit">
            Save statistics
          </button>
          {statusMessage && <p role="status">{statusMessage}</p>}
        </form>
      </section>
    </main>
  )
}

export default PlayerProfile
