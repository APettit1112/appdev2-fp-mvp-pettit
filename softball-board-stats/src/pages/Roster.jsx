import { useState } from 'react'
import PlayerCard from '../components/PlayerCard.jsx'
import { useTeam } from '../context/TeamContext.jsx'

function Roster() {
  // Read the shared roster from context.
  const { addPlayer, getPlayers, removePlayer } = useTeam()
  const players = getPlayers()
  const [searchText, setSearchText] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const searchTerm = searchText.trim().toLowerCase()
  const filteredPlayers = players.filter((player) =>
    `${player.name} ${player.position}`
      .toLowerCase()
      .includes(searchTerm),
  )

  function handleAddPlayer(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = formData.get('name').trim()
    const position = formData.get('position').trim()
    const jerseyNumber = Number(formData.get('jerseyNumber'))

    addPlayer({ name, position, jerseyNumber })
    setStatusMessage(`${name} has been added to the roster.`)
    event.currentTarget.reset()
  }

  function handleRemovePlayer(playerId) {
    removePlayer(playerId)
    setStatusMessage('Player removed from the roster.')
  }

  return (
    <main className="roster-page">
      <header className="roster-header">
        <h1>Roster</h1>
        <p>{players.length} players on the team</p>
      </header>
      <form className="roster-form" onSubmit={handleAddPlayer}>
        <h2>Add a player</h2>
        <div className="roster-form-fields">
          <label>
            Player name
            <input name="name" type="text" required maxLength="80" />
          </label>
          <label>
            Position
            <input name="position" type="text" required maxLength="50" />
          </label>
          <label>
            Jersey number
            <input
              name="jerseyNumber"
              type="number"
              min="0"
              max="99"
              step="1"
              required
            />
          </label>
        </div>
        <button className="roster-submit-button" type="submit">
          Add player
        </button>
      </form>
      {statusMessage && <p role="status">{statusMessage}</p>}
      <div className="roster-search">
        <label htmlFor="player-search">Search players</label>
        <input
          id="player-search"
          type="search"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          placeholder="Search by name or position"
        />
      </div>
      {filteredPlayers.length > 0 ? (
        <section className="player-grid" aria-label="Team roster">
          {filteredPlayers.map((player) => (
            <PlayerCard
              key={player.id}
              player={player}
              onRemove={handleRemovePlayer}
            />
          ))}
        </section>
      ) : (
        <p role="status">
          {players.length > 0 ? 'No players found.' : 'The roster is empty.'}
        </p>
      )}
    </main>
  )
}

export default Roster
