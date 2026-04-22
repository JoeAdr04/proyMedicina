import './MetricCard.css';

function MetricCard({ className = '', label, value }) {
  const classNames = ['summary-item', className].filter(Boolean).join(' ');

  return (
    <div className={classNames}>
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  );
}

export default MetricCard;