import PropTypes from 'prop-types'

function StatCard({ label, value }) {
  return (
    <article className="stat-card">
      <h2>{label}</h2>
      <p className="stat-card-value">{value}</p>
    </article>
  )
}

StatCard.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
}

export default StatCard
