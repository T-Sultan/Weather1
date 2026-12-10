export type Unit = "metric" | "imperial";

export interface Place {
  id: string;
  name: string;
  /** e.g. "Lagos, Nigeria" */
  region: string;
  latitude: number;
  longitude: number;
}

export interface CurrentConditions {
  time: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  isDay: boolean;
}

export interface DailyForecast {
  date: string;
  weatherCode: number;
  max: number;
  min: number;
  precipitationChance: number | null;
}

export interface Forecast {
  timezone: string;
  current: CurrentConditions;
  daily: DailyForecast[];
}
