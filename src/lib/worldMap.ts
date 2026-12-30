import DottedMap from 'dotted-map';

export interface HubCity {
  id: string;
  city: string;
  label: string;
  timeZone: string;
  lat: number;
  lng: number;
  x: number;
  y: number;
  arcPath: string;
}

export interface WorldMapData {
  viewBox: string;
  dotsSvgInner: string;
  delhi: { x: number; y: number };
  cities: HubCity[];
}

const TARGET_HUBS = [
  { id: 'ny', city: 'New York', label: 'EST/EDT', timeZone: 'America/New_York', lat: 40.7128, lng: -74.006 },
  { id: 'lon', city: 'London', label: 'GMT/BST', timeZone: 'Europe/London', lat: 51.5072, lng: -0.1276 },
  { id: 'dxb', city: 'Dubai', label: 'GST', timeZone: 'Asia/Dubai', lat: 25.2048, lng: 55.2708 },
  { id: 'sin', city: 'Singapore', label: 'SGT', timeZone: 'Asia/Singapore', lat: 1.3521, lng: 103.8198 },
  { id: 'syd', city: 'Sydney', label: 'AEST/AEDT', timeZone: 'Australia/Sydney', lat: -33.8688, lng: 151.2093 },
] as const;

let cachedMapData: WorldMapData | null = null;

export function getWorldMapData(): WorldMapData {
  if (cachedMapData) return cachedMapData;

  const map = new DottedMap({ height: 54, grid: 'diagonal' });
  const rawSvg = map.getSVG({
    radius: 0.22,
    color: 'currentColor',
    shape: 'circle',
    backgroundColor: 'transparent',
  });

  const viewBoxMatch = rawSvg.match(/viewBox="([^"]+)"/);
  const viewBox = viewBoxMatch ? viewBoxMatch[1] : '0 0 107 54';
  const dotsSvgInner = rawSvg
    .replace(/^<svg[^>]*>/i, '')
    .replace(/<\/svg>\s*$/i, '')
    .trim();

  const delhiPin = map.getPin({ lat: 28.6139, lng: 77.209 }) ?? { x: 75, y: 24 };
  const cities: HubCity[] = TARGET_HUBS.map((hub) => {
    const pin = map.getPin({ lat: hub.lat, lng: hub.lng }) ?? delhiPin;
    const midX = (delhiPin.x + pin.x) / 2;
    const dist = Math.hypot(pin.x - delhiPin.x, pin.y - delhiPin.y);
    const lift = Math.max(4, Math.min(16, dist * 0.28));
    const midY = Math.min(delhiPin.y, pin.y) - lift;
    const arcPath = `M ${delhiPin.x.toFixed(2)} ${delhiPin.y.toFixed(2)} Q ${midX.toFixed(2)} ${midY.toFixed(2)} ${pin.x.toFixed(2)} ${pin.y.toFixed(2)}`;

    return {
      ...hub,
      x: Number(pin.x.toFixed(2)),
      y: Number(pin.y.toFixed(2)),
      arcPath,
    };
  });

  cachedMapData = {
    viewBox,
    dotsSvgInner,
    delhi: { x: Number(delhiPin.x.toFixed(2)), y: Number(delhiPin.y.toFixed(2)) },
    cities,
  };

  return cachedMapData;
}
