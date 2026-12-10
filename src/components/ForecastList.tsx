import type { DailyForecast, Unit } from "../api/types";
import { describeWeather } from "../lib/weatherCodes";
import { dayLabel, fullDate, round, tempUnit } from "../lib/format";
import { WeatherIcon } from "./WeatherIcon";

interface Props {
  days: DailyForecast[];
  unit: Unit;
}

/**
 * Each row draws the day's low–high range on a shared scale across all five
 * days, so warmer and cooler days are visible at a glance.
 */
export function ForecastList({ days, unit }: Props) {
  const lo = Math.min(...days.map((d) => d.min));
  const hi = Math.max(...days.map((d) => d.max));
  const span = Math.max(hi - lo, 1);

  return (
    <section className="card" aria-labelledby="forecast-heading">
      <h2 id="forecast-heading" className="card-title">
        5-day forecast <span className="muted small">({tempUnit(unit)})</span>
      </h2>
      <ol className="forecast">
        {days.map((d, i) => {
          const { label, condition } = describeWeather(d.weatherCode);
          const left = ((d.min - lo) / span) * 100;
          const width = ((d.max - d.min) / span) * 100;
          return (
            <li key={d.date} className="forecast-row">
              <div className="forecast-day">
                <span className="day-name">{dayLabel(d.date, i)}</span>
                <span className="muted small">{fullDate(d.date)}</span>
              </div>
              <div className="forecast-cond" title={label}>
                <WeatherIcon condition={condition} size={28} />
                <span className="visually-hidden">{label}</span>
                {d.precipitationChance != null && d.precipitationChance >= 20 && (
                  <span className="rain-chance">{d.precipitationChance}%</span>
                )}
              </div>
              <span className="t-min">{round(d.min)}°</span>
              <div className="range" aria-hidden="true">
                <span className="range-bar" style={{ left: `${left}%`, width: `${Math.max(width, 4)}%` }} />
              </div>
              <span className="t-max">{round(d.max)}°</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
