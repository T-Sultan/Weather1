import { describeWeather } from "../lib/weatherCodes";
import { dayLabel, localTime } from "../lib/format";
import { getForecast } from "../api/openMeteo";
import { ApiError } from "../api/client";
import { jsonResponse, lagosForecast } from "./fixtures";

describe("describeWeather", () => {
  it("maps WMO codes to labels and conditions", () => {
    expect(describeWeather(0)).toEqual({ label: "Clear sky", condition: "clear" });
    expect(describeWeather(95).condition).toBe("storm");
  });

  it("falls back for unknown codes", () => {
    expect(describeWeather(1234).label).toBe("Unknown");
  });
});

describe("format", () => {
  it("labels the first day as Today and the rest by weekday", () => {
    expect(dayLabel("2026-12-10", 0)).toBe("Today");
    expect(dayLabel("2026-12-11", 1)).toBe("Fri");
  });

  it("formats the place's local time without timezone shifting", () => {
    expect(localTime("2026-12-10T00:05")).toBe("Dec 10, 12:05 AM");
    expect(localTime("2026-12-10T13:30")).toBe("Dec 10, 1:30 PM");
  });
});

describe("getForecast", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("normalises the API response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(lagosForecast)));
    const f = await getForecast(6.45, 3.39, "metric");
    expect(f.current.temperature).toBe(31.4);
    expect(f.current.isDay).toBe(true);
    expect(f.daily).toHaveLength(5);
    expect(f.daily[3]).toEqual({ date: "2026-12-13", weatherCode: 95, max: 29.6, min: 23.5, precipitationChance: 70 });
  });

  it("throws a typed ApiError with the API's reason on 4xx", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ reason: "Latitude must be in range" }, 400)));
    const err = await getForecast(999, 0, "metric").catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(400);
    expect(err.message).toContain("Latitude must be in range");
  });

  it("throws a friendly error when the network fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(getForecast(6.45, 3.39, "metric")).rejects.toThrow("Couldn't reach the weather service");
  });
});
