/** Turns an Open-Meteo reply into what the Weather app shows. */

export type Sky = "clear" | "partly" | "cloudy" | "fog" | "rain" | "storm" | "snow";

export interface Forecast {
  /** Local time of the reading, such as 2026-12-22T14:30. */
  at: string;
  now: { temp: number; feels: number; humidity: number; wind: number; /** Where the wind comes from, in degrees. 0 is north. */ from: number; code: number; day: boolean };
  hours: { time: string; temp: number; code: number; rain: number; day: boolean }[];
  days: { date: string; code: number; low: number; high: number; rain: number; uv: number; sunrise: string; sunset: string }[];
}

/** World Meteorological Organization weather codes. */
export function describe(code: number, day = true): { sky: Sky; text: string } {
  if (code === 0) return { sky: "clear", text: day ? "Sunny" : "Clear" };
  if (code === 1) return { sky: "partly", text: day ? "Mostly sunny" : "Mostly clear" };
  if (code === 2) return { sky: "partly", text: "Partly cloudy" };
  if (code === 3) return { sky: "cloudy", text: "Cloudy" };
  if (code === 45 || code === 48) return { sky: "fog", text: "Fog" };
  if (code >= 51 && code <= 57) return { sky: "rain", text: "Drizzle" };
  if (code >= 61 && code <= 67) return { sky: "rain", text: code === 65 ? "Heavy rain" : code === 61 ? "Light rain" : "Rain" };
  if (code >= 80 && code <= 82) return { sky: "rain", text: code === 82 ? "Heavy showers" : "Showers" };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { sky: "snow", text: "Snow" };
  if (code >= 95) return { sky: "storm", text: "Thunderstorms" };
  return { sky: "cloudy", text: "Cloudy" };
}

export function forecastUrl(latitude: number, longitude: number, zone: string): string {
  const query = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    timezone: zone,
    forecast_days: "7",
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_direction_10m,weather_code,is_day",
    hourly: "temperature_2m,weather_code,precipitation_probability,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset",
  });
  return `https://api.open-meteo.com/v1/forecast?${query}`;
}

type Columns = Record<string, (string | number | null)[]>;

export function readForecast(raw: unknown, hours = 24): Forecast {
  const { current, hourly, daily } = (raw ?? {}) as { current?: Record<string, string | number>; hourly?: Columns; daily?: Columns };
  if (!current || !hourly?.time || !daily?.time) throw new Error("Unexpected weather reply");
  const number = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? Math.round(value) : 0);
  const at = String(current.time);
  const first = Math.max(0, hourly.time.findIndex((t) => String(t) >= `${at.slice(0, 13)}:00`));
  return {
    at,
    now: {
      temp: number(current.temperature_2m),
      feels: number(current.apparent_temperature),
      humidity: number(current.relative_humidity_2m),
      wind: number(current.wind_speed_10m),
      from: number(current.wind_direction_10m),
      code: number(current.weather_code),
      day: current.is_day === 1,
    },
    hours: hourly.time.slice(first, first + hours).map((time, i) => ({
      time: String(time),
      temp: number(hourly.temperature_2m?.[first + i]),
      code: number(hourly.weather_code?.[first + i]),
      rain: number(hourly.precipitation_probability?.[first + i]),
      day: hourly.is_day?.[first + i] === 1,
    })),
    days: daily.time.map((date, i) => ({
      date: String(date),
      code: number(daily.weather_code?.[i]),
      low: number(daily.temperature_2m_min?.[i]),
      high: number(daily.temperature_2m_max?.[i]),
      rain: number(daily.precipitation_probability_max?.[i]),
      uv: number(daily.uv_index_max?.[i]),
      sunrise: String(daily.sunrise?.[i] ?? ""),
      sunset: String(daily.sunset?.[i] ?? ""),
    })),
  };
}

export const toFahrenheit = (celsius: number) => Math.round((celsius * 9) / 5 + 32);
