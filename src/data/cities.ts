export interface WorldCity {
  name: string;
  country: string;
  timeZone: string;
  lat: number;
  lng: number;
  pop: number;
}

export const DELHI_CITY: WorldCity = {
  name: 'Delhi',
  country: 'India',
  timeZone: 'Asia/Kolkata',
  lat: 28.6139,
  lng: 77.209,
  pop: 24998000,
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

/**
 * Compact curated representatives by IANA zone for instant initial auto-detection
 * without eagerly fetching 445 KB public/data/cities.json before input focus.
 */
export const WORLD_CITIES: WorldCity[] = [
  { name: 'New York', country: 'United States', timeZone: 'America/New_York', lat: 40.713, lng: -74.006, pop: 19354922 },
  { name: 'San Francisco', country: 'United States', timeZone: 'America/Los_Angeles', lat: 37.775, lng: -122.419, pop: 3592294 },
  { name: 'Los Angeles', country: 'United States', timeZone: 'America/Los_Angeles', lat: 34.052, lng: -118.244, pop: 12815475 },
  { name: 'Seattle', country: 'United States', timeZone: 'America/Los_Angeles', lat: 47.606, lng: -122.332, pop: 3643765 },
  { name: 'Austin', country: 'United States', timeZone: 'America/Chicago', lat: 30.267, lng: -97.743, pop: 1650000 },
  { name: 'Chicago', country: 'United States', timeZone: 'America/Chicago', lat: 41.878, lng: -87.63, pop: 8675982 },
  { name: 'Boston', country: 'United States', timeZone: 'America/New_York', lat: 42.36, lng: -71.059, pop: 4465000 },
  { name: 'Miami', country: 'United States', timeZone: 'America/New_York', lat: 25.762, lng: -80.192, pop: 5589000 },
  { name: 'Toronto', country: 'Canada', timeZone: 'America/Toronto', lat: 43.653, lng: -79.383, pop: 5213000 },
  { name: 'Vancouver', country: 'Canada', timeZone: 'America/Vancouver', lat: 49.283, lng: -123.121, pop: 2313328 },
  { name: 'Mexico City', country: 'Mexico', timeZone: 'America/Mexico_City', lat: 19.433, lng: -99.133, pop: 19028000 },
  { name: 'São Paulo', country: 'Brazil', timeZone: 'America/Sao_Paulo', lat: -23.551, lng: -46.633, pop: 18845000 },
  { name: 'London', country: 'United Kingdom', timeZone: 'Europe/London', lat: 51.507, lng: -0.128, pop: 8567000 },
  { name: 'Dublin', country: 'Ireland', timeZone: 'Europe/Dublin', lat: 53.35, lng: -6.26, pop: 1059000 },
  { name: 'Paris', country: 'France', timeZone: 'Europe/Paris', lat: 48.857, lng: 2.352, pop: 9904000 },
  { name: 'Berlin', country: 'Germany', timeZone: 'Europe/Berlin', lat: 52.52, lng: 13.405, pop: 3406000 },
  { name: 'Amsterdam', country: 'Netherlands', timeZone: 'Europe/Amsterdam', lat: 52.368, lng: 4.904, pop: 1031000 },
  { name: 'Zurich', country: 'Switzerland', timeZone: 'Europe/Zurich', lat: 47.377, lng: 8.542, pop: 1108000 },
  { name: 'Stockholm', country: 'Sweden', timeZone: 'Europe/Stockholm', lat: 59.329, lng: 18.069, pop: 1264000 },
  { name: 'Madrid', country: 'Spain', timeZone: 'Europe/Madrid', lat: 40.417, lng: -3.704, pop: 5567000 },
  { name: 'Lisbon', country: 'Portugal', timeZone: 'Europe/Lisbon', lat: 38.722, lng: -9.139, pop: 2812000 },
  { name: 'Warsaw', country: 'Poland', timeZone: 'Europe/Warsaw', lat: 52.23, lng: 21.012, pop: 1707000 },
  { name: 'Tel Aviv', country: 'Israel', timeZone: 'Asia/Jerusalem', lat: 32.085, lng: 34.782, pop: 3128000 },
  { name: 'Istanbul', country: 'Turkey', timeZone: 'Europe/Istanbul', lat: 41.008, lng: 28.978, pop: 10061000 },
  { name: 'Riyadh', country: 'Saudi Arabia', timeZone: 'Asia/Riyadh', lat: 24.714, lng: 46.675, pop: 4465000 },
  { name: 'Dubai', country: 'United Arab Emirates', timeZone: 'Asia/Dubai', lat: 25.205, lng: 55.271, pop: 2502715 },
  { name: 'Abu Dhabi', country: 'United Arab Emirates', timeZone: 'Asia/Dubai', lat: 24.454, lng: 54.377, pop: 1205963 },
  { name: 'Doha', country: 'Qatar', timeZone: 'Asia/Qatar', lat: 25.285, lng: 51.531, pop: 1450000 },
  { name: 'Nairobi', country: 'Kenya', timeZone: 'Africa/Nairobi', lat: -1.292, lng: 36.822, pop: 3010000 },
  { name: 'Lagos', country: 'Nigeria', timeZone: 'Africa/Lagos', lat: 6.524, lng: 3.379, pop: 9466000 },
  { name: 'Johannesburg', country: 'South Africa', timeZone: 'Africa/Johannesburg', lat: -26.204, lng: 28.047, pop: 3435000 },
  { name: 'Cairo', country: 'Egypt', timeZone: 'Africa/Cairo', lat: 30.044, lng: 31.236, pop: 11893000 },
  { name: 'Mumbai', country: 'India', timeZone: 'Asia/Kolkata', lat: 19.076, lng: 72.878, pop: 18978000 },
  { name: 'Bengaluru', country: 'India', timeZone: 'Asia/Kolkata', lat: 12.972, lng: 77.595, pop: 6787000 },
  { name: 'Singapore', country: 'Singapore', timeZone: 'Asia/Singapore', lat: 1.352, lng: 103.82, pop: 5183700 },
  { name: 'Kuala Lumpur', country: 'Malaysia', timeZone: 'Asia/Kuala_Lumpur', lat: 3.139, lng: 101.687, pop: 1448000 },
  { name: 'Jakarta', country: 'Indonesia', timeZone: 'Asia/Jakarta', lat: -6.209, lng: 106.846, pop: 9125000 },
  { name: 'Bangkok', country: 'Thailand', timeZone: 'Asia/Bangkok', lat: 13.756, lng: 100.502, pop: 6704000 },
  { name: 'Manila', country: 'Philippines', timeZone: 'Asia/Manila', lat: 14.6, lng: 120.984, pop: 11100000 },
  { name: 'Hong Kong', country: 'Hong Kong', timeZone: 'Asia/Hong_Kong', lat: 22.319, lng: 114.169, pop: 7206000 },
  { name: 'Shanghai', country: 'China', timeZone: 'Asia/Shanghai', lat: 31.23, lng: 121.474, pop: 14987000 },
  { name: 'Tokyo', country: 'Japan', timeZone: 'Asia/Tokyo', lat: 35.676, lng: 139.65, pop: 35676000 },
  { name: 'Seoul', country: 'South Korea', timeZone: 'Asia/Seoul', lat: 37.567, lng: 126.978, pop: 9796000 },
  { name: 'Sydney', country: 'Australia', timeZone: 'Australia/Sydney', lat: -33.869, lng: 151.209, pop: 4630000 },
  { name: 'Melbourne', country: 'Australia', timeZone: 'Australia/Melbourne', lat: -37.814, lng: 144.963, pop: 4170000 },
  { name: 'Auckland', country: 'New Zealand', timeZone: 'Pacific/Auckland', lat: -36.851, lng: 174.765, pop: 1377000 },
];

export function isIndiaTimeZone(tz: string): boolean {
  const norm = tz.trim();
  return norm === 'Asia/Kolkata' || norm === 'Asia/Calcutta';
}

export function findLargestCityInZone(tz: string, pool: WorldCity[] = WORLD_CITIES): WorldCity | null {
  const normalized = tz === 'Asia/Calcutta' ? 'Asia/Kolkata' : tz;
  if (isIndiaTimeZone(normalized)) return null;
  const matches = pool
    .filter((c) => c.timeZone === normalized)
    .sort((a, b) => b.pop - a.pop);
  return matches[0] || null;
}
