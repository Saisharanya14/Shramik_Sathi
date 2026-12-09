export function StatusBadge({ status }) {
  const normalized = (status || '').toLowerCase();
  return (
    <span className={`badge badge-${normalized}`}>
      <span className="badge-dot" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
