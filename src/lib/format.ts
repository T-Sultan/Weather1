import type { Unit } from "../api/types";

export const tempUnit = (unit: Unit) => (unit === "metric" ? "°C" : "°F");
export const speedUnit = (unit: Unit) => (unit === "metric" ? "km/h" : "mph");

export const round = (n: number) => Math.round(n);

/** "2026-12-10" → "Thu" (or "Today" for the first day). Parsed as a calendar date, not UTC midnight. */
export function dayLabel(isoDate: string, index: number): string {
  if (index === 0) return "Today";
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "short" });
}

export function fullDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** Local time at the place, from the API's "YYYY-MM-DDTHH:mm" string. */
export function localTime(isoDateTime: string): string {
  const [date, time] = isoDateTime.split("T");
  const [h, min] = time.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${fullDate(date)}, ${hour12}:${String(min).padStart(2, "0")} ${suffix}`;
}
