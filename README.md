# Skycast: weather dashboard

Search any city or use your current location to see live conditions and a 5-day forecast. Built with React 19, TypeScript and TanStack Query on the free [Open-Meteo](https://open-meteo.com/) API. No API key is needed.

![Skycast dashboard](docs/desktop.png)

## Features

- **City search** with a 300 ms debounce, request cancellation and full keyboard navigation (an accessible combobox).
- **Geolocation** with clear messages for denied, unavailable and timed-out permission requests.
- **Current conditions:** temperature, feels-like, humidity, wind and chance of rain, all in the place's local time.
- **5-day forecast** with a temperature range bar drawn on a shared scale, so warmer and cooler days stand out.
- **°C / °F toggle.** Your unit and last place are remembered between visits.
- **Loading, error and empty states:** skeleton screens, a retry button, and friendly API error messages.
- **Background refresh** every 15 minutes and when the tab regains focus.
- Responsive layout, dark mode and reduced-motion support.

| Loading | Error | Mobile |
| --- | --- | --- |
| ![Loading](docs/loading.png) | ![Error](docs/error.png) | ![Mobile](docs/mobile.png) |

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest + React Testing Library
npm run build      # type-check and production build
```

Requires Node 20 or newer.

## How async data is handled

| Concern | Approach |
| --- | --- |
| Fetching and caching | TanStack Query. Forecasts are keyed by coordinates and unit, so switching back to a city you already viewed is instant. |
| Stale typing requests | The search input is debounced, and each query's `AbortSignal` is passed to `fetch`, so outdated requests are cancelled. |
| Errors | `fetchJson` throws a typed `ApiError` with the HTTP status and the API's own reason. Network failures get a plain-language message. |
| Retries | 5xx and network errors retry twice. 4xx errors fail fast, since bad input won't fix itself. |
| Freshness | `staleTime` of 10 minutes, `refetchInterval` of 15 minutes, and refetch on window focus. The header shows "Updating…" during background refreshes. |
| Geolocation | Callback API wrapped in a hook with an `AbortController`, so a second click cancels the first lookup. |
| Persistence | `localStorage` reads and writes are wrapped in `try/catch`, so private browsing never crashes the app. |

## Project structure

```
src/
  api/          fetch wrapper, Open-Meteo client, types
  hooks/        useForecast, usePlaceSearch, useGeolocation, useDebouncedValue
  components/   SearchBox, CurrentWeather, ForecastList, UnitToggle, States, WeatherIcon
  lib/          WMO weather-code mapping, formatting, safe storage
  test/         unit and integration tests with a mocked fetch
```

## Tests

13 tests cover the API normaliser, error handling, weather-code mapping, date formatting, and the full user flow: search → select → skeleton → forecast, debouncing, retry after an error, unit switching, and a denied location permission.

## Deploying

Run `npm run build` and deploy the `dist/` folder to Vercel, Netlify or GitHub Pages. No environment variables are needed.

## Credits

Weather and geocoding data from [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). Place names for your location come from BigDataCloud's free reverse-geocoding endpoint.
