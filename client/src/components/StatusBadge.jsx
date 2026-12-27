function StatusBadge({ status }) {
  const safeStatus = status || 'Applied';
  const variant = safeStatus.toLowerCase();

  return (
    <span className={`status-badge status-${variant}`}>
      <span className="status-dot" aria-hidden="true" />
      {safeStatus}
    </span>
  );
}

export default StatusBadge;
