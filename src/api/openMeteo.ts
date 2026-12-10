import { ApiError, fetchJson } from "./client";
import type { Forecast, Place, Unit } from "./types";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const REVERSE_URL = "https://api.bigdatacloud.net/data/reverse-geocode-client";

/* ---------- Raw API shapes (only the fields we use) ---------- */

interface GeocodingResponse {
  results?: Array<{
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    admin1?: string;
  }>;
}

interface ForecastResponse {
  timezone: string;
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
    is_day: 0 | 1;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max?: (number | null)[];
  };
}

/* ---------- Public API ---------- */

export async function searchPlaces(query: string, signal?: AbortSignal): Promise<Place[]> {
  const params = new URLSearchParams({ name: query, count: "6", language: "en", format: "json" });
  const data = await fetchJson<GeocodingResponse>(`${GEOCODING_URL}?${params}`, signal);

  return (data.results ?? []).map((r) => ({
    id: String(r.id),
    name: r.name,
    region: [r.admin1, r.country].filter(Boolean).join(", "),
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}

export async function getForecast(
  latitude: number,
  longitude: number,
  unit: Unit,
  signal?: AbortSignal,
): Promise<Forecast> {
  const params = new URLSearchParams({
    latitude: latitude.toFixed(4),
    longitude: longitude.toFixed(4),
    current:
      "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    forecast_days: "5",
    timezone: "auto",
    temperature_unit: unit === "metric" ? "celsius" : "fahrenheit",
    wind_speed_unit: unit === "metric" ? "kmh" : "mph",
  });

  const data = await fetchJson<ForecastResponse>(`${FORECAST_URL}?${params}`, signal);
  if (!data.current || !data.daily?.time) {
    throw new ApiError("The weather service returned an unexpected response.");
  }

  const { current: c, daily: d } = data;
  return {
    timezone: data.timezone,
    current: {
      time: c.time,
      temperature: c.temperature_2m,
      feelsLike: c.apparent_temperature,
      humidity: c.relative_humidity_2m,
      windSpeed: c.wind_speed_10m,
      weatherCode: c.weather_code,
      isDay: c.is_day === 1,
    },
    daily: d.time.map((date, i) => ({
      date,
      weatherCode: d.weather_code[i],
      max: d.temperature_2m_max[i],
      min: d.temperature_2m_min[i],
      precipitationChance: d.precipitation_probability_max?.[i] ?? null,
    })),
  };
}

/**
 * Turns browser coordinates into a readable place name. Open-Meteo has no
 * reverse geocoding, so this uses BigDataCloud's free keyless endpoint and
 * falls back to a generic label if it fails — the forecast never depends on it.
 */
export async function reverseGeocode(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<Place> {
  const fallback: Place = {
    id: `geo:${latitude.toFixed(3)},${longitude.toFixed(3)}`,
    name: "Your location",
    region: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
    latitude,
    longitude,
  };

  try {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      localityLanguage: "en",
    });
    const data = await fetchJson<{ city?: string; locality?: string; principalSubdivision?: string; countryName?: string }>(
      `${REVERSE_URL}?${params}`,
      signal,
    );
    const name = data.city || data.locality;
    if (!name) return fallback;
    return {
      ...fallback,
      name,
      region: [data.principalSubdivision, data.countryName].filter(Boolean).join(", "),
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    return fallback;
  }
}
