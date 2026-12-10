export const lagosForecast = {
  timezone: "Africa/Lagos",
  current: {
    time: "2026-12-10T11:30",
    temperature_2m: 31.4,
    apparent_temperature: 35.2,
    relative_humidity_2m: 62,
    wind_speed_10m: 11.3,
    weather_code: 2,
    is_day: 1,
  },
  daily: {
    time: ["2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-14"],
    weather_code: [2, 1, 80, 95, 3],
    temperature_2m_max: [32.1, 32.8, 30.4, 29.6, 31.2],
    temperature_2m_min: [24.3, 24.9, 24.1, 23.5, 24.0],
    precipitation_probability_max: [10, 5, 45, 70, 15],
  },
};

export const lagosSearch = {
  results: [
    { id: 2332459, name: "Lagos", latitude: 6.4541, longitude: 3.3947, country: "Nigeria", admin1: "Lagos" },
    { id: 2737824, name: "Lagos", latitude: 37.1029, longitude: -8.6732, country: "Portugal", admin1: "Faro" },
  ],
};

export function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
