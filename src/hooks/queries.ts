import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getForecast, searchPlaces } from "../api/openMeteo";
import type { Place, Unit } from "../api/types";

export const queryKeys = {
  places: (query: string) => ["places", query.toLowerCase()] as const,
  forecast: (lat: number, lon: number, unit: Unit) =>
    ["forecast", lat.toFixed(3), lon.toFixed(3), unit] as const,
};

export function usePlaceSearch(query: string) {
  const trimmed = query.trim();
  return useQuery({
    queryKey: queryKeys.places(trimmed),
    queryFn: ({ signal }) => searchPlaces(trimmed, signal),
    enabled: trimmed.length >= 2,
    staleTime: 1000 * 60 * 60, // city coordinates don't change
    placeholderData: keepPreviousData, // keep the list steady while typing
  });
}

export function useForecast(place: Place | null, unit: Unit) {
  return useQuery({
    queryKey: place ? queryKeys.forecast(place.latitude, place.longitude, unit) : ["forecast", "none"],
    queryFn: ({ signal }) => getForecast(place!.latitude, place!.longitude, unit, signal),
    enabled: place !== null,
    staleTime: 1000 * 60 * 10, // Open-Meteo updates roughly every 15 minutes
    refetchInterval: 1000 * 60 * 15,
    refetchOnWindowFocus: true,
  });
}
