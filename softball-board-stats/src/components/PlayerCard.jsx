import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'

function PlayerCard({ player, onRemove }) {
  return (
    <article className="player-card">
      <Link to={`/players/${player.id}`} className="player-card-link">
        <h2>{player.name}</h2>
        <p>{player.position}</p>
      </Link>
      {onRemove && (
        <div className="player-card-actions">
          <button
            className="player-remove-button"
            type="button"
            onClick={() => onRemove(player.id)}
          >
            Remove {player.name}
          </button>
        </div>
      )}
    </article>
  )
}

PlayerCard.propTypes = {
  player: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    position: PropTypes.string.isRequired,
  }).isRequired,
  onRemove: PropTypes.func,
}

export default PlayerCard
