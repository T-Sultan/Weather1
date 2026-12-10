/** WMO weather interpretation codes used by Open-Meteo. */
export type Condition = "clear" | "partly" | "cloudy" | "fog" | "drizzle" | "rain" | "snow" | "storm";

interface CodeInfo {
  label: string;
  condition: Condition;
}

const CODES: Record<number, CodeInfo> = {
  0: { label: "Clear sky", condition: "clear" },
  1: { label: "Mainly clear", condition: "clear" },
  2: { label: "Partly cloudy", condition: "partly" },
  3: { label: "Overcast", condition: "cloudy" },
  45: { label: "Fog", condition: "fog" },
  48: { label: "Freezing fog", condition: "fog" },
  51: { label: "Light drizzle", condition: "drizzle" },
  53: { label: "Drizzle", condition: "drizzle" },
  55: { label: "Heavy drizzle", condition: "drizzle" },
  56: { label: "Freezing drizzle", condition: "drizzle" },
  57: { label: "Heavy freezing drizzle", condition: "drizzle" },
  61: { label: "Light rain", condition: "rain" },
  63: { label: "Rain", condition: "rain" },
  65: { label: "Heavy rain", condition: "rain" },
  66: { label: "Freezing rain", condition: "rain" },
  67: { label: "Heavy freezing rain", condition: "rain" },
  71: { label: "Light snow", condition: "snow" },
  73: { label: "Snow", condition: "snow" },
  75: { label: "Heavy snow", condition: "snow" },
  77: { label: "Snow grains", condition: "snow" },
  80: { label: "Light showers", condition: "rain" },
  81: { label: "Showers", condition: "rain" },
  82: { label: "Violent showers", condition: "rain" },
  85: { label: "Snow showers", condition: "snow" },
  86: { label: "Heavy snow showers", condition: "snow" },
  95: { label: "Thunderstorm", condition: "storm" },
  96: { label: "Thunderstorm with hail", condition: "storm" },
  99: { label: "Severe thunderstorm with hail", condition: "storm" },
};

export function describeWeather(code: number): CodeInfo {
  return CODES[code] ?? { label: "Unknown", condition: "cloudy" };
}
