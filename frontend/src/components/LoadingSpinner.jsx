export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="spinner-wrap" role="status" aria-live="polite">
      <div className="spinner-3d" aria-hidden="true">
        <div className="spinner-ring-outer" />
        <div className="spinner-ring-inner" />
      </div>
      <span>{label}</span>
    </div>
  );
}
