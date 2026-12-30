export interface WorldCity {
  name: string;
  timeZone: string;
  lat: number;
  lng: number;
}

export const DELHI_CITY: WorldCity = {
  name: 'Delhi',
  timeZone: 'Asia/Kolkata',
  lat: 28.6139,
  lng: 77.209,
};

export const DEFAULT_CITY_NAMES = [
  'New York',
  'San Francisco',
  'London',
  'Berlin',
  'Dubai',
  'Singapore',
  'Sydney',
] as const;

export const WORLD_CITIES: WorldCity[] = [
  { name: 'New York', timeZone: 'America/New_York', lat: 40.7128, lng: -74.006 },
  { name: 'San Francisco', timeZone: 'America/Los_Angeles', lat: 37.7749, lng: -122.4194 },
  { name: 'Los Angeles', timeZone: 'America/Los_Angeles', lat: 34.0522, lng: -118.2437 },
  { name: 'Seattle', timeZone: 'America/Los_Angeles', lat: 47.6062, lng: -122.3321 },
  { name: 'Austin', timeZone: 'America/Chicago', lat: 30.2672, lng: -97.7431 },
  { name: 'Chicago', timeZone: 'America/Chicago', lat: 41.8781, lng: -87.6298 },
  { name: 'Boston', timeZone: 'America/New_York', lat: 42.3601, lng: -71.0589 },
  { name: 'Miami', timeZone: 'America/New_York', lat: 25.7617, lng: -80.1918 },
  { name: 'Toronto', timeZone: 'America/Toronto', lat: 43.6532, lng: -79.3832 },
  { name: 'Vancouver', timeZone: 'America/Vancouver', lat: 49.2827, lng: -123.1207 },
  { name: 'Mexico City', timeZone: 'America/Mexico_City', lat: 19.4326, lng: -99.1332 },
  { name: 'São Paulo', timeZone: 'America/Sao_Paulo', lat: -23.5505, lng: -46.6333 },
  { name: 'London', timeZone: 'Europe/London', lat: 51.5072, lng: -0.1276 },
  { name: 'Dublin', timeZone: 'Europe/Dublin', lat: 53.3498, lng: -6.2603 },
  { name: 'Paris', timeZone: 'Europe/Paris', lat: 48.8566, lng: 2.3522 },
  { name: 'Berlin', timeZone: 'Europe/Berlin', lat: 52.52, lng: 13.405 },
  { name: 'Amsterdam', timeZone: 'Europe/Amsterdam', lat: 52.3676, lng: 4.9041 },
  { name: 'Zurich', timeZone: 'Europe/Zurich', lat: 47.3769, lng: 8.5417 },
  { name: 'Stockholm', timeZone: 'Europe/Stockholm', lat: 59.3293, lng: 18.0686 },
  { name: 'Madrid', timeZone: 'Europe/Madrid', lat: 40.4168, lng: -3.7038 },
  { name: 'Lisbon', timeZone: 'Europe/Lisbon', lat: 38.7223, lng: -9.1393 },
  { name: 'Warsaw', timeZone: 'Europe/Warsaw', lat: 52.2297, lng: 21.0122 },
  { name: 'Tel Aviv', timeZone: 'Asia/Jerusalem', lat: 32.0853, lng: 34.7818 },
  { name: 'Istanbul', timeZone: 'Europe/Istanbul', lat: 41.0082, lng: 28.9784 },
  { name: 'Riyadh', timeZone: 'Asia/Riyadh', lat: 24.7136, lng: 46.6753 },
  { name: 'Dubai', timeZone: 'Asia/Dubai', lat: 25.2048, lng: 55.2708 },
  { name: 'Abu Dhabi', timeZone: 'Asia/Dubai', lat: 24.4539, lng: 54.3773 },
  { name: 'Doha', timeZone: 'Asia/Qatar', lat: 25.2854, lng: 51.531 },
  { name: 'Nairobi', timeZone: 'Africa/Nairobi', lat: -1.2921, lng: 36.8219 },
  { name: 'Lagos', timeZone: 'Africa/Lagos', lat: 6.5244, lng: 3.3792 },
  { name: 'Johannesburg', timeZone: 'Africa/Johannesburg', lat: -26.2041, lng: 28.0473 },
  { name: 'Cairo', timeZone: 'Africa/Cairo', lat: 30.0444, lng: 31.2357 },
  { name: 'Mumbai', timeZone: 'Asia/Kolkata', lat: 19.076, lng: 72.8777 },
  { name: 'Bengaluru', timeZone: 'Asia/Kolkata', lat: 12.9716, lng: 77.5946 },
  { name: 'Singapore', timeZone: 'Asia/Singapore', lat: 1.3521, lng: 103.8198 },
  { name: 'Kuala Lumpur', timeZone: 'Asia/Kuala_Lumpur', lat: 3.139, lng: 101.6869 },
  { name: 'Jakarta', timeZone: 'Asia/Jakarta', lat: -6.2088, lng: 106.8456 },
  { name: 'Bangkok', timeZone: 'Asia/Bangkok', lat: 13.7563, lng: 100.5018 },
  { name: 'Manila', timeZone: 'Asia/Manila', lat: 14.5995, lng: 120.9842 },
  { name: 'Hong Kong', timeZone: 'Asia/Hong_Kong', lat: 22.3193, lng: 114.1694 },
  { name: 'Shanghai', timeZone: 'Asia/Shanghai', lat: 31.2304, lng: 121.4737 },
  { name: 'Tokyo', timeZone: 'Asia/Tokyo', lat: 35.6762, lng: 139.6503 },
  { name: 'Seoul', timeZone: 'Asia/Seoul', lat: 37.5665, lng: 126.978 },
  { name: 'Sydney', timeZone: 'Australia/Sydney', lat: -33.8688, lng: 151.2093 },
  { name: 'Melbourne', timeZone: 'Australia/Melbourne', lat: -37.8136, lng: 144.9631 },
  { name: 'Auckland', timeZone: 'Pacific/Auckland', lat: -36.8509, lng: 174.7645 },
];

/** Matches an IANA timezone (including Asia/Calcutta -> Mumbai/Bengaluru/Delhi) to a city on our list */
export function findCityForTimeZone(tz: string): WorldCity {
  const normalized = tz === 'Asia/Calcutta' ? 'Asia/Kolkata' : tz;
  if (normalized === 'Asia/Kolkata') {
    return WORLD_CITIES.find((c) => c.name === 'Mumbai') || WORLD_CITIES[0];
  }
  const exact = WORLD_CITIES.find((c) => c.timeZone === normalized);
  if (exact) return exact;
  return WORLD_CITIES.find((c) => c.name === 'London') || WORLD_CITIES[0];
}
