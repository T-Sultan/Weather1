import type { Forecast, Place, Unit } from "../api/types";
import { describeWeather } from "../lib/weatherCodes";
import { localTime, round, speedUnit, tempUnit } from "../lib/format";
import { WeatherIcon } from "./WeatherIcon";

interface Props {
  place: Place;
  forecast: Forecast;
  unit: Unit;
  isRefreshing: boolean;
}

export function CurrentWeather({ place, forecast, unit, isRefreshing }: Props) {
  const { current, daily } = forecast;
  const { label, condition } = describeWeather(current.weatherCode);
  const today = daily[0];

  return (
    <section className="card current" aria-labelledby="current-heading" data-condition={condition}>
      <header className="current-head">
        <div>
          <h2 id="current-heading">{place.name}</h2>
          <p className="muted">{place.region}</p>
        </div>
        <p className="muted small current-time">
          {isRefreshing ? "Updating…" : `Local time ${localTime(current.time)}`}
        </p>
      </header>

      <div className="current-main">
        <WeatherIcon condition={condition} isDay={current.isDay} size={88} />
        <div>
          <p className="temp-now">
            {round(current.temperature)}
            <span className="temp-unit">{tempUnit(unit)}</span>
          </p>
          <p className="condition">{label}</p>
          {today && (
            <p className="muted small">
              H {round(today.max)}° · L {round(today.min)}°
            </p>
          )}
        </div>
      </div>

      <dl className="stats">
        <div>
          <dt>Feels like</dt>
          <dd>
            {round(current.feelsLike)}
            {tempUnit(unit)}
          </dd>
        </div>
        <div>
          <dt>Humidity</dt>
          <dd>{round(current.humidity)}%</dd>
        </div>
        <div>
          <dt>Wind</dt>
          <dd>
            {round(current.windSpeed)} {speedUnit(unit)}
          </dd>
        </div>
        <div>
          <dt>Rain chance</dt>
          <dd>{today?.precipitationChance != null ? `${today.precipitationChance}%` : "—"}</dd>
        </div>
      </dl>
    </section>
  );
}
