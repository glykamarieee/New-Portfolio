/** Cities Clock knows, with where they sit on its map. Add a line to add a place. */
export interface City {
  name: string;
  country: string;
  zone: string;
  lat: number;
  lon: number;
}

const rows: [string, string, string, number, number][] = [
  ["Accra", "Ghana", "Africa/Accra", 5.6, -0.2],
  ["Amsterdam", "Netherlands", "Europe/Amsterdam", 52.4, 4.9],
  ["Anchorage", "United States", "America/Anchorage", 61.2, -149.9],
  ["Athens", "Greece", "Europe/Athens", 38, 23.7],
  ["Auckland", "New Zealand", "Pacific/Auckland", -36.8, 174.8],
  ["Bangkok", "Thailand", "Asia/Bangkok", 13.8, 100.5],
  ["Barcelona", "Spain", "Europe/Madrid", 41.4, 2.2],
  ["Beijing", "China", "Asia/Shanghai", 39.9, 116.4],
  ["Berlin", "Germany", "Europe/Berlin", 52.5, 13.4],
  ["Bogotá", "Colombia", "America/Bogota", 4.7, -74.1],
  ["Brisbane", "Australia", "Australia/Brisbane", -27.5, 153],
  ["Brussels", "Belgium", "Europe/Brussels", 50.8, 4.4],
  ["Buenos Aires", "Argentina", "America/Argentina/Buenos_Aires", -34.6, -58.4],
  ["Cairo", "Egypt", "Africa/Cairo", 30, 31.2],
  ["Cape Town", "South Africa", "Africa/Johannesburg", -33.9, 18.4],
  ["Casablanca", "Morocco", "Africa/Casablanca", 33.6, -7.6],
  ["Chicago", "United States", "America/Chicago", 41.9, -87.6],
  ["Colombo", "Sri Lanka", "Asia/Colombo", 6.9, 79.9],
  ["Copenhagen", "Denmark", "Europe/Copenhagen", 55.7, 12.6],
  ["Delhi", "India", "Asia/Kolkata", 28.6, 77.2],
  ["Denver", "United States", "America/Denver", 39.7, -105],
  ["Dhaka", "Bangladesh", "Asia/Dhaka", 23.8, 90.4],
  ["Doha", "Qatar", "Asia/Qatar", 25.3, 51.5],
  ["Dubai", "United Arab Emirates", "Asia/Dubai", 25.2, 55.3],
  ["Dublin", "Ireland", "Europe/Dublin", 53.3, -6.3],
  ["Hanoi", "Vietnam", "Asia/Bangkok", 21, 105.8],
  ["Helsinki", "Finland", "Europe/Helsinki", 60.2, 24.9],
  ["Ho Chi Minh City", "Vietnam", "Asia/Ho_Chi_Minh", 10.8, 106.7],
  ["Hong Kong", "China", "Asia/Hong_Kong", 22.3, 114.2],
  ["Honolulu", "United States", "Pacific/Honolulu", 21.3, -157.9],
  ["Istanbul", "Türkiye", "Europe/Istanbul", 41, 29],
  ["Jakarta", "Indonesia", "Asia/Jakarta", -6.2, 106.8],
  ["Jerusalem", "Israel", "Asia/Jerusalem", 31.8, 35.2],
  ["Johannesburg", "South Africa", "Africa/Johannesburg", -26.2, 28],
  ["Karachi", "Pakistan", "Asia/Karachi", 24.9, 67],
  ["Kathmandu", "Nepal", "Asia/Kathmandu", 27.7, 85.3],
  ["Kuala Lumpur", "Malaysia", "Asia/Kuala_Lumpur", 3.1, 101.7],
  ["Kuwait City", "Kuwait", "Asia/Kuwait", 29.4, 48],
  ["Kyiv", "Ukraine", "Europe/Kyiv", 50.5, 30.5],
  ["Lagos", "Nigeria", "Africa/Lagos", 6.5, 3.4],
  ["Lima", "Peru", "America/Lima", -12, -77],
  ["Lisbon", "Portugal", "Europe/Lisbon", 38.7, -9.1],
  ["London", "United Kingdom", "Europe/London", 51.5, -0.1],
  ["Los Angeles", "United States", "America/Los_Angeles", 34.1, -118.2],
  ["Madrid", "Spain", "Europe/Madrid", 40.4, -3.7],
  ["Manila", "Philippines", "Asia/Manila", 14.6, 121],
  ["Melbourne", "Australia", "Australia/Melbourne", -37.8, 145],
  ["Mexico City", "Mexico", "America/Mexico_City", 19.4, -99.1],
  ["Milan", "Italy", "Europe/Rome", 45.5, 9.2],
  ["Montréal", "Canada", "America/Toronto", 45.5, -73.6],
  ["Moscow", "Russia", "Europe/Moscow", 55.8, 37.6],
  ["Mumbai", "India", "Asia/Kolkata", 19.1, 72.9],
  ["Nairobi", "Kenya", "Africa/Nairobi", -1.3, 36.8],
  ["New York", "United States", "America/New_York", 40.7, -74],
  ["Osaka", "Japan", "Asia/Tokyo", 34.7, 135.5],
  ["Oslo", "Norway", "Europe/Oslo", 59.9, 10.8],
  ["Paris", "France", "Europe/Paris", 48.9, 2.4],
  ["Perth", "Australia", "Australia/Perth", -31.9, 115.9],
  ["Phnom Penh", "Cambodia", "Asia/Phnom_Penh", 11.6, 104.9],
  ["Prague", "Czechia", "Europe/Prague", 50.1, 14.4],
  ["Reykjavík", "Iceland", "Atlantic/Reykjavik", 64.1, -21.9],
  ["Riyadh", "Saudi Arabia", "Asia/Riyadh", 24.7, 46.7],
  ["Rome", "Italy", "Europe/Rome", 41.9, 12.5],
  ["San Francisco", "United States", "America/Los_Angeles", 37.8, -122.4],
  ["Santiago", "Chile", "America/Santiago", -33.4, -70.7],
  ["São Paulo", "Brazil", "America/Sao_Paulo", -23.6, -46.6],
  ["Seattle", "United States", "America/Los_Angeles", 47.6, -122.3],
  ["Seoul", "South Korea", "Asia/Seoul", 37.6, 127],
  ["Shanghai", "China", "Asia/Shanghai", 31.2, 121.5],
  ["Singapore", "Singapore", "Asia/Singapore", 1.4, 103.8],
  ["Stockholm", "Sweden", "Europe/Stockholm", 59.3, 18.1],
  ["Sydney", "Australia", "Australia/Sydney", -33.9, 151.2],
  ["Taipei", "Taiwan", "Asia/Taipei", 25, 121.6],
  ["Tokyo", "Japan", "Asia/Tokyo", 35.7, 139.7],
  ["Toronto", "Canada", "America/Toronto", 43.7, -79.4],
  ["Vancouver", "Canada", "America/Vancouver", 49.3, -123.1],
  ["Vienna", "Austria", "Europe/Vienna", 48.2, 16.4],
  ["Warsaw", "Poland", "Europe/Warsaw", 52.2, 21],
  ["Wellington", "New Zealand", "Pacific/Auckland", -41.3, 174.8],
  ["Yangon", "Myanmar", "Asia/Yangon", 16.8, 96.2],
  ["Zurich", "Switzerland", "Europe/Zurich", 47.4, 8.5],
];

export const cities: City[] = rows.map(([name, country, zone, lat, lon]) => ({ name, country, zone, lat, lon }));

/** Shown the first time Clock opens, from east to west. */
export const FIRST_CITIES = ["Sydney", "Tokyo", "Singapore", "Dubai", "London", "New York", "Los Angeles"];

export const cityNamed = (name: string) => cities.find((c) => c.name === name);

/** Letters only, so "sao paulo" finds São Paulo. */
const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function findCities(query: string, skip: string[] = []): City[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  return cities
    .filter((c) => !skip.includes(c.name) && words.every((w) => plain(`${c.name} ${c.country}`).includes(w)))
    .sort((a, b) => Number(plain(b.name).startsWith(words[0] ?? "")) - Number(plain(a.name).startsWith(words[0] ?? "")));
}

const RAD = Math.PI / 180;

/** The point on Earth with the sun straight overhead at that moment. */
export function sunAt(at: number): { lat: number; lon: number } {
  const date = new Date(at);
  const day = (at - Date.UTC(date.getUTCFullYear(), 0, 1)) / 86_400_000;
  const b = ((2 * Math.PI) / 365.24) * (day - 81);
  const drift = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const hours = date.getUTCHours() + date.getUTCMinutes() / 60 + drift / 60;
  return { lat: -23.44 * Math.cos(((2 * Math.PI) / 365.24) * (day + 10)), lon: ((180 - hours * 15 + 540) % 360) - 180 };
}

/** How high the sun stands there: 1 overhead, 0 on the horizon, below 0 at night. */
export function daylight(lat: number, lon: number, sun: { lat: number; lon: number }): number {
  return Math.sin(lat * RAD) * Math.sin(sun.lat * RAD) + Math.cos(lat * RAD) * Math.cos(sun.lat * RAD) * Math.cos((lon - sun.lon) * RAD);
}
