/** Loading, error and empty states, kept together so they look consistent. */

export function DashboardSkeleton() {
  return (
    <div className="grid" aria-busy="true" aria-label="Loading weather">
      <div className="card skeleton-card">
        <div className="sk sk-title" />
        <div className="sk sk-line" style={{ width: "30%" }} />
        <div className="sk-row">
          <div className="sk sk-circle" />
          <div className="sk sk-big" />
        </div>
        <div className="sk-stats">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="sk sk-stat" />
          ))}
        </div>
      </div>
      <div className="card skeleton-card">
        <div className="sk sk-line" style={{ width: "40%" }} />
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="sk sk-row-line" />
        ))}
      </div>
    </div>
  );
}

interface ErrorProps {
  title: string;
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
}

export function ErrorState({ title, message, onRetry, retrying }: ErrorProps) {
  return (
    <div className="card state error-state" role="alert">
      <svg viewBox="0 0 24 24" className="state-glyph" aria-hidden="true">
        <path d="M12 3 2 20h20L12 3z" />
        <line x1="12" y1="10" x2="12" y2="14" />
        <circle cx="12" cy="17" r="0.6" />
      </svg>
      <h2>{title}</h2>
      <p className="muted">{message}</p>
      {onRetry && (
        <button type="button" className="btn" onClick={onRetry} disabled={retrying}>
          {retrying ? "Retrying…" : "Try again"}
        </button>
      )}
    </div>
  );
}

interface EmptyProps {
  onLocate: () => void;
  locating: boolean;
}

export function EmptyState({ onLocate, locating }: EmptyProps) {
  return (
    <div className="card state">
      <h2>Check the weather anywhere</h2>
      <p className="muted">Search for a city above, or use your current location.</p>
      <button type="button" className="btn" onClick={onLocate} disabled={locating}>
        {locating ? "Finding you…" : "Use my location"}
      </button>
    </div>
  );
}
