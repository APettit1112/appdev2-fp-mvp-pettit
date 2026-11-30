import PropTypes from 'prop-types'
import { createContext, useContext, useRef, useState } from 'react'

const TeamContext = createContext(null)

// Sample roster data for the MVP.
const samplePlayers = [
  {
    id: '1',
    name: 'Anslie Pettit',
    position: 'Pitcher',
    jerseyNumber: 52,
    stats: { gamesPlayed: 0, atBats: 0, hits: 0, homeRuns: 0 },
  },
  {
    id: '2',
    name: 'Hallee Bridge',
    position: 'Outfielder',
    jerseyNumber: 17,
    stats: { gamesPlayed: 0, atBats: 0, hits: 0, homeRuns: 0 },
  },
  {
    id: '3',
    name: 'Shelibie Hutto',
    position: 'Catcher',
    jerseyNumber: 3,
    stats: { gamesPlayed: 0, atBats: 0, hits: 0, homeRuns: 0 },
  },
  {
    id: '4',
    name: 'Emma Scott',
    position: 'First Base',
    jerseyNumber: 9,
    stats: { gamesPlayed: 0, atBats: 0, hits: 0, homeRuns: 0 },
  },
]

export function TeamProvider({ children }) {
  // Keep shared player data in React state.
  const [players, setPlayers] = useState(samplePlayers)
  const nextPlayerId = useRef(samplePlayers.length + 1)

  // Provide simple ways to read the roster.
  function getPlayers() {
    return players
  }

  function addPlayer(player) {
    const newPlayer = {
      ...player,
      id: String(nextPlayerId.current),
      stats: { gamesPlayed: 0, atBats: 0, hits: 0, homeRuns: 0 },
    }
    nextPlayerId.current += 1
    setPlayers((currentPlayers) => [...currentPlayers, newPlayer])
  }

  function removePlayer(playerId) {
    setPlayers((currentPlayers) =>
      currentPlayers.filter((player) => player.id !== playerId),
    )
  }

  function updatePlayerStats(playerId, stats) {
    setPlayers((currentPlayers) =>
      currentPlayers.map((player) =>
        player.id === playerId
          ? { ...player, stats: { ...player.stats, ...stats } }
          : player,
      ),
    )
  }

  function getPlayerById(playerId) {
    return players.find((player) => player.id === playerId)
  }

  return (
    <TeamContext.Provider
      value={{
        players,
        setPlayers,
        addPlayer,
        removePlayer,
        updatePlayerStats,
        getPlayers,
        getPlayerById,
      }}
    >
      {children}
    </TeamContext.Provider>
  )
}

TeamProvider.propTypes = {
  children: PropTypes.node.isRequired,
}

export function useTeam() {
  const context = useContext(TeamContext)

  // Make sure this hook is used inside the provider.
  if (!context) {
    throw new Error('useTeam must be used within a TeamProvider')
  }

  return context
}
