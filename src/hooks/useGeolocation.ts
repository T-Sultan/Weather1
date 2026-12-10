import { useCallback, useRef, useState } from "react";
import { reverseGeocode } from "../api/openMeteo";
import type { Place } from "../api/types";

type Status = "idle" | "locating" | "error";

const MESSAGES: Record<number, string> = {
  1: "Location access was denied. Allow it in your browser settings, or search for a city.",
  2: "Your location couldn't be determined. Try searching for a city instead.",
  3: "Finding your location took too long. Please try again.",
};

/**
 * Wraps navigator.geolocation in a promise-based, cancellable API with
 * friendly error messages. Resolves to a named Place.
 */
export function useGeolocation(onLocated: (place: Place) => void) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);

  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setStatus("error");
      setError("Your browser doesn't support geolocation. Search for a city instead.");
      return;
    }

    controller.current?.abort();
    const ac = new AbortController();
    controller.current = ac;
    setStatus("locating");
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const place = await reverseGeocode(coords.latitude, coords.longitude, ac.signal);
          if (ac.signal.aborted) return;
          setStatus("idle");
          onLocated(place);
        } catch {
          // aborted by a newer request; nothing to do
        }
      },
      (err) => {
        if (ac.signal.aborted) return;
        setStatus("error");
        setError(MESSAGES[err.code] ?? "Something went wrong getting your location.");
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 5 * 60_000 },
    );
  }, [onLocated]);

  const dismissError = useCallback(() => {
    setStatus("idle");
    setError(null);
  }, []);

  return { locate, status, error, dismissError };
}
