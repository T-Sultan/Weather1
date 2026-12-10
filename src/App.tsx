import { useCallback, useEffect, useState } from "react";
import type { Place, Unit } from "./api/types";
import { useForecast } from "./hooks/queries";
import { useGeolocation } from "./hooks/useGeolocation";
import { loadJson, saveJson } from "./lib/storage";
import { SearchBox } from "./components/SearchBox";
import { UnitToggle } from "./components/UnitToggle";
import { CurrentWeather } from "./components/CurrentWeather";
import { ForecastList } from "./components/ForecastList";
import { DashboardSkeleton, EmptyState, ErrorState } from "./components/States";

const PLACE_KEY = "skycast:place";
const UNIT_KEY = "skycast:unit";

export default function App() {
  const [place, setPlace] = useState<Place | null>(() => loadJson<Place | null>(PLACE_KEY, null));
  const [unit, setUnit] = useState<Unit>(() => loadJson<Unit>(UNIT_KEY, "metric"));

  useEffect(() => saveJson(PLACE_KEY, place), [place]);
  useEffect(() => saveJson(UNIT_KEY, unit), [unit]);

  const onLocated = useCallback((p: Place) => setPlace(p), []);
  const geo = useGeolocation(onLocated);
  const forecast = useForecast(place, unit);

  let content;
  if (!place) {
    content = <EmptyState onLocate={geo.locate} locating={geo.status === "locating"} />;
  } else if (forecast.isPending) {
    content = <DashboardSkeleton />;
  } else if (forecast.isError) {
    content = (
      <ErrorState
        title={`Couldn't load the weather for ${place.name}`}
        message={forecast.error.message}
        onRetry={() => forecast.refetch()}
        retrying={forecast.isFetching}
      />
    );
  } else {
    content = (
      <div className="grid">
        <CurrentWeather
          place={place}
          forecast={forecast.data}
          unit={unit}
          isRefreshing={forecast.isFetching}
        />
        <ForecastList days={forecast.data.daily} unit={unit} />
      </div>
    );
  }

  return (
    <div className="app">
      <header className="topbar">
        <h1 className="brand">Skycast</h1>
        <div className="controls">
          <SearchBox onSelect={setPlace} />
          <button
            type="button"
            className="btn btn-icon"
            onClick={geo.locate}
            disabled={geo.status === "locating"}
            aria-label="Use my location"
            title="Use my location"
          >
            {geo.status === "locating" ? (
              <span className="spinner" />
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="3.5" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
              </svg>
            )}
          </button>
          <UnitToggle unit={unit} onChange={setUnit} />
        </div>
      </header>

      {geo.error && (
        <div className="banner" role="alert">
          <span>{geo.error}</span>
          <button type="button" className="link" onClick={geo.dismissError}>
            Dismiss
          </button>
        </div>
      )}

      <main>{content}</main>

      <footer className="footer muted small">
        Weather data by{" "}
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
          Open-Meteo
        </a>
      </footer>
    </div>
  );
}
