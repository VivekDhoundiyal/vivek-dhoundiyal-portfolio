import {
  DEFAULT_CITY_NAMES,
  DELHI_CITY,
  WORLD_CITIES,
  findLargestCityInZone,
  isIndiaTimeZone,
  type WorldCity,
} from '../data/cities';
import {
  calculateTimezoneOverlap,
  formatTimeInZone,
  getTimezoneOffsetMinutes,
  IST_TIMEZONE,
} from '../lib/timezone';

type LatLng = [number, number];
type RawCityTuple = [string, string, string, number, number, number];

let cleanupHours: (() => void) | null = null;
let cachedAllCities: WorldCity[] | null = null;
let citiesFetchPromise: Promise<WorldCity[]> | null = null;

function normalizeFold(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function loadAllCitiesOnFocus(): Promise<WorldCity[]> {
  if (cachedAllCities) return Promise.resolve(cachedAllCities);
  if (citiesFetchPromise) return citiesFetchPromise;

  citiesFetchPromise = fetch('/data/cities.json')
    .then((res) => (res.ok ? (res.json() as Promise<RawCityTuple[]>) : []))
    .then((rows) => {
      cachedAllCities = rows.map(([name, country, timeZone, lat, lng, pop]) => ({
        name,
        country,
        timeZone,
        lat,
        lng,
        pop,
      }));
      return cachedAllCities;
    })
    .catch(() => WORLD_CITIES);

  return citiesFetchPromise;
}

function buildIanaFallbackCities(): WorldCity[] {
  const intlAny = Intl as unknown as { supportedValuesOf?: (key: string) => string[] };
  if (typeof intlAny.supportedValuesOf !== 'function') return [];
  const zones = intlAny.supportedValuesOf('timeZone');
  return zones.map((tz) => {
    const parts = tz.split('/');
    const cityLabel = (parts[parts.length - 1] || tz).replace(/_/g, ' ');
    const regionLabel = parts.length > 1 ? parts[0].replace(/_/g, ' ') : 'IANA Time Zone';
    return {
      name: cityLabel,
      country: `${regionLabel} (${tz})`,
      timeZone: tz,
      lat: DELHI_CITY.lat,
      lng: DELHI_CITY.lng,
      pop: 1,
    };
  });
}

let cachedIanaFallbacks: WorldCity[] | null = null;

export function searchCities(query: string, pool: WorldCity[], limit = 8): WorldCity[] {
  const q = normalizeFold(query);
  if (!q) {
    return pool.slice(0, limit);
  }

  const cityPrefix: WorldCity[] = [];
  const countryPrefix: WorldCity[] = [];
  const containsMatches: WorldCity[] = [];

  for (let i = 0; i < pool.length; i += 1) {
    const c = pool[i];
    const cityNorm = normalizeFold(c.name);
    const countryNorm = normalizeFold(c.country);

    if (cityNorm.startsWith(q)) {
      cityPrefix.push(c);
    } else if (countryNorm.startsWith(q)) {
      countryPrefix.push(c);
    } else if (cityNorm.includes(q) || countryNorm.includes(q)) {
      containsMatches.push(c);
    }
  }

  const combined = [...cityPrefix, ...countryPrefix, ...containsMatches];
  if (combined.length >= limit) {
    return combined.slice(0, limit);
  }

  // Fallback to Intl.supportedValuesOf('timeZone') IANA zone names
  if (!cachedIanaFallbacks) cachedIanaFallbacks = buildIanaFallbackCities();
  const seenKey = new Set(combined.map((c) => `${c.name}|${c.timeZone}`));
  for (const z of cachedIanaFallbacks) {
    const tzNorm = normalizeFold(z.timeZone);
    const nameNorm = normalizeFold(z.name);
    if (tzNorm.includes(q) || nameNorm.includes(q)) {
      const k = `${z.name}|${z.timeZone}`;
      if (!seenKey.has(k)) {
        seenKey.add(k);
        combined.push(z);
        if (combined.length >= limit) break;
      }
    }
  }

  return combined.slice(0, limit);
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function latLngToCartesian(latDeg: number, lngDeg: number): [number, number, number] {
  const lat = degToRad(latDeg);
  const lng = degToRad(lngDeg);
  const cosLat = Math.cos(lat);
  return [cosLat * Math.sin(lng), Math.sin(lat), cosLat * Math.cos(lng)];
}

function rotatePoint(
  x: number,
  y: number,
  z: number,
  rotLngRad: number,
  rotLatRad: number
): [number, number, number] {
  const cosY = Math.cos(rotLngRad);
  const sinY = Math.sin(rotLngRad);
  const x1 = x * cosY + z * sinY;
  const z1 = -x * sinY + z * cosY;

  const cosX = Math.cos(rotLatRad);
  const sinX = Math.sin(rotLatRad);
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;

  return [x1, y2, z2];
}

function getZoneHourMinuteSecond(timeZone: string, now: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(now);

  const map: Record<string, number> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = Number(p.value);
  }
  const hour = map.hour === 24 ? 0 : map.hour || 0;
  return {
    hour,
    minute: map.minute || 0,
    second: map.second || 0,
  };
}

function buildSlerpArc(a: LatLng, b: LatLng, steps = 28): [number, number, number][] {
  const [ax, ay, az] = latLngToCartesian(a[0], a[1]);
  const [bx, by, bz] = latLngToCartesian(b[0], b[1]);
  const dot = Math.max(-1, Math.min(1, ax * bx + ay * by + az * bz));
  const omega = Math.acos(dot);
  const pts: [number, number, number][] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let px: number;
    let py: number;
    let pz: number;
    if (omega < 0.001) {
      px = ax;
      py = ay;
      pz = az;
    } else {
      const sinO = Math.sin(omega);
      const wA = Math.sin((1 - t) * omega) / sinO;
      const wB = Math.sin(t * omega) / sinO;
      px = wA * ax + wB * bx;
      py = wA * ay + wB * by;
      pz = wA * az + wB * bz;
    }
    const lift = 1 + Math.sin(t * Math.PI) * 0.16;
    pts.push([px * lift, py * lift, pz * lift]);
  }
  return pts;
}

export function initHoursSection() {
  cleanupHours?.();
  const ac = new AbortController();
  const { signal } = ac;

  const canvas = document.getElementById('hours-globe-canvas') as HTMLCanvasElement | null;
  const input = document.getElementById('city-picker-input') as HTMLInputElement | null;
  const form = document.getElementById('city-picker-form') as HTMLFormElement | null;
  const listEl = document.getElementById('city-autocomplete-list');
  const replyEl = document.getElementById('city-picker-reply');
  const clocksGrid = document.getElementById('analog-clocks-grid');
  const visitorCard = clocksGrid?.querySelector<HTMLElement>('[data-visitor-slot]');
  const section = document.getElementById('hours');
  if (!canvas || !section || !clocksGrid) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let accentHex = '#C5F82A';
  let accentRgb = '197, 248, 42';

  const cs = getComputedStyle(document.documentElement);
  const hex = cs.getPropertyValue('--accent').trim();
  const rgb = cs.getPropertyValue('--accent-rgb').trim();
  if (hex) accentHex = hex;
  if (rgb) accentRgb = rgb;

  // Initial visitor detection (do NOT auto-select if Asia/Kolkata!)
  let visitorCity: WorldCity | null = null;
  let initialReply = "You're in India too, so any time works.";
  try {
    const savedRaw = localStorage.getItem('vd-visitor-city-json');
    if (savedRaw) {
      visitorCity = JSON.parse(savedRaw) as WorldCity;
    } else {
      const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York';
      if (!isIndiaTimeZone(browserTz)) {
        visitorCity = findLargestCityInZone(browserTz) || WORLD_CITIES[0];
      }
    }
  } catch {
    visitorCity = WORLD_CITIES[0];
  }

  let landDots: Array<[number, number, number]> = [];
  const computeTargetRotation = (city: WorldCity | null) => {
    if (!city) {
      const [, ,] = latLngToCartesian(DELHI_CITY.lat, DELHI_CITY.lng);
      return {
        rotLng: -degToRad(DELHI_CITY.lng),
        rotLat: degToRad(DELHI_CITY.lat) * 0.72,
      };
    }
    const [dx, dy, dz] = latLngToCartesian(DELHI_CITY.lat, DELHI_CITY.lng);
    const [cx, cy, cz] = latLngToCartesian(city.lat, city.lng);
    const mx = dx + cx;
    const my = dy + cy;
    const mz = dz + cz;
    const midLng = Math.atan2(mx, mz);
    const midLat = Math.atan2(my, Math.hypot(mx, mz));
    return {
      rotLng: -midLng,
      rotLat: Math.max(-0.85, Math.min(0.85, midLat * 0.72)),
    };
  };

  let { rotLng, rotLat } = computeTargetRotation(visitorCity);
  let targetRotLng: number | null = null;
  let targetRotLat: number | null = null;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragRotLng = rotLng;
  let dragRotLat = rotLat;
  let inViewport = true;
  let arcProgress = reduced ? 1 : 0;
  let pulsePhase = 0;
  let rafId = 0;
  let width = 440;
  let height = 440;

  const arcCities = () => {
    const base = DEFAULT_CITY_NAMES.map((n) => WORLD_CITIES.find((c) => c.name === n)!);
    if (visitorCity && !base.some((c) => c.name === visitorCity!.name && c.timeZone === visitorCity!.timeZone)) {
      base.push(visitorCity);
    }
    return base.map((c) => ({
      city: c,
      pts: buildSlerpArc([DELHI_CITY.lat, DELHI_CITY.lng], [c.lat, c.lng]),
      isVisitor: Boolean(visitorCity && c.name === visitorCity.name && c.timeZone === visitorCity.timeZone),
    }));
  };

  let currentArcs = arcCities();

  const resizeCanvas = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(240, rect.width);
    height = Math.max(240, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resizeCanvas();

  let loadedLand = false;
  const loadLandDots = async () => {
    if (loadedLand) return;
    loadedLand = true;
    try {
      const res = await fetch('/data/land.json');
      if (!res.ok) return;
      const pairs = (await res.json()) as Array<[number, number]>;
      landDots = pairs.map(([lat, lng]) => latLngToCartesian(lat, lng));
      drawGlobeFrame();
    } catch {}
  };

  function drawGlobeFrame() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const r = Math.min(width, height) * 0.42;

    const outerGlow = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, r * 1.24);
    outerGlow.addColorStop(0, `rgba(${accentRgb}, 0.14)`);
    outerGlow.addColorStop(1, `rgba(${accentRgb}, 0)`);
    ctx.fillStyle = outerGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.24, 0, Math.PI * 2);
    ctx.fill();

    const sphereGrad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.28, r * 0.1, cx, cy, r);
    sphereGrad.addColorStop(0, '#1B1E24');
    sphereGrad.addColorStop(0.75, '#0F1115');
    sphereGrad.addColorStop(1, '#08090B');
    ctx.fillStyle = sphereGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(${accentRgb}, 0.32)`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < landDots.length; i++) {
      const [lx, ly, lz] = landDots[i];
      const [px, py, pz] = rotatePoint(lx, ly, lz, rotLng, rotLat);
      if (pz <= 0.02) continue;
      const sx = cx + px * r;
      const sy = cy - py * r;
      const alpha = 0.16 + 0.62 * pz;
      ctx.fillStyle = `rgba(241, 239, 234, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, pz > 0.65 ? 1.55 : 1.15, 0, Math.PI * 2);
      ctx.fill();
    }

    const maxStep = Math.max(2, Math.floor(arcProgress * 28));
    for (const arc of currentArcs) {
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= maxStep && i < arc.pts.length; i++) {
        const [ax, ay, az] = arc.pts[i];
        const [px, py, pz] = rotatePoint(ax, ay, az, rotLng, rotLat);
        if (pz < -0.08) {
          started = false;
          continue;
        }
        const sx = cx + px * r;
        const sy = cy - py * r;
        if (!started) {
          ctx.moveTo(sx, sy);
          started = true;
        } else {
          ctx.lineTo(sx, sy);
        }
      }
      ctx.strokeStyle = arc.isVisitor ? accentHex : `rgba(${accentRgb}, 0.28)`;
      ctx.lineWidth = arc.isVisitor ? 2.6 : 1.05;
      ctx.stroke();
    }

    // Delhi pin ("Delhi · me")
    const [dx0, dy0, dz0] = latLngToCartesian(DELHI_CITY.lat, DELHI_CITY.lng);
    const [dx, dy, dz] = rotatePoint(dx0, dy0, dz0, rotLng, rotLat);
    if (dz > 0) {
      const dsx = cx + dx * r;
      const dsy = cy - dy * r;
      const ringR = 5 + (pulsePhase % 1) * 11;
      const ringAlpha = Math.max(0, 1 - (pulsePhase % 1));
      ctx.strokeStyle = `rgba(${accentRgb}, ${ringAlpha.toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(dsx, dsy, ringR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = accentHex;
      ctx.beginPath();
      ctx.arc(dsx, dsy, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '600 12px "Geist Mono Variable", monospace';
      ctx.fillStyle = accentHex;
      ctx.fillText('Delhi · me', dsx + 8, dsy - 6);
    }

    // Visitor city pin ("{City} · you")
    if (visitorCity) {
      const [vx0, vy0, vz0] = latLngToCartesian(visitorCity.lat, visitorCity.lng);
      const [vx, vy, vz] = rotatePoint(vx0, vy0, vz0, rotLng, rotLat);
      if (vz > 0) {
        const vsx = cx + vx * r;
        const vsy = cy - vy * r;
        ctx.fillStyle = '#F1EFEA';
        ctx.strokeStyle = accentHex;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(vsx, vsy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = '600 12px "Geist Mono Variable", monospace';
        ctx.fillStyle = '#F1EFEA';
        ctx.fillText(`${visitorCity.name} · you`, vsx + 8, vsy + 14);
      }
    }
  }

  const animate = () => {
    if (!inViewport || reduced) {
      rafId = 0;
      return;
    }

    if (arcProgress < 1) {
      arcProgress = Math.min(1, arcProgress + 0.018);
    }
    pulsePhase += 0.015;

    if (!isDragging) {
      if (targetRotLng !== null && targetRotLat !== null) {
        let dLng = targetRotLng - rotLng;
        while (dLng > Math.PI) dLng -= Math.PI * 2;
        while (dLng < -Math.PI) dLng += Math.PI * 2;
        const dLat = targetRotLat - rotLat;
        rotLng += dLng * 0.14;
        rotLat += dLat * 0.14;
        if (Math.abs(dLng) < 0.004 && Math.abs(dLat) < 0.004) {
          targetRotLng = null;
          targetRotLat = null;
        }
      } else {
        rotLng += 0.0022;
      }
    }

    drawGlobeFrame();
    rafId = window.requestAnimationFrame(animate);
  };

  // Drag rotation
  canvas.addEventListener(
    'pointerdown',
    (e: PointerEvent) => {
      isDragging = true;
      targetRotLng = null;
      targetRotLat = null;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragRotLng = rotLng;
      dragRotLat = rotLat;
      canvas.setPointerCapture(e.pointerId);
    },
    { signal }
  );

  canvas.addEventListener(
    'pointermove',
    (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      rotLng = dragRotLng + dx * 0.0065;
      rotLat = Math.max(-0.88, Math.min(0.88, dragRotLat + dy * 0.0065));
      if (reduced) drawGlobeFrame();
    },
    { signal }
  );

  const endDrag = (e: PointerEvent) => {
    if (!isDragging) return;
    isDragging = false;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {}
  };
  canvas.addEventListener('pointerup', endDrag, { signal });
  canvas.addEventListener('pointercancel', endDrag, { signal });

  const getCityStatus = (city: WorldCity, now: Date) => {
    const istOffset = getTimezoneOffsetMinutes(IST_TIMEZONE, now);
    const cityOffset = getTimezoneOffsetMinutes(city.timeZone, now);
    const ov = calculateTimezoneOverlap(city.timeZone, { date: now });

    const delhiHMS = getZoneHourMinuteSecond(IST_TIMEZONE, now);
    const delhiWorking = delhiHMS.hour >= 13 && delhiHMS.hour < 22;
    const cityHMS = getZoneHourMinuteSecond(city.timeZone, now);
    const cityWorking = cityHMS.hour >= 9 && cityHMS.hour < 18;

    let cardStatus = 'Early or late calls work';
    if (istOffset === cityOffset) {
      cardStatus = delhiWorking ? 'Working now · same zone' : 'Same time zone · flexible';
    } else if (delhiWorking && cityWorking) {
      cardStatus = 'We could talk right now';
    } else if (ov.overlapHours > 0) {
      cardStatus = `${ov.overlapHours} working hours shared`;
    }

    let reply = `${city.name}: I take early or late calls, so it works.`;
    if (istOffset === cityOffset) {
      reply = `${city.name} is on my time zone. Any time works.`;
    } else if (ov.overlapHours > 0) {
      reply = `${city.name}: we share ${ov.overlapHours} working hours every day.`;
    }

    return { cardStatus, reply };
  };

  const renderClocks = () => {
    const now = new Date();
    const allCards = Array.from(clocksGrid.querySelectorAll<HTMLElement>('[data-clock-card]'));

    // Toggle "You" card cleanly & deduplicate default cards if visitor chose one of them
    if (visitorCard) {
      if (visitorCity) {
        visitorCard.hidden = false;
        visitorCard.classList.add('flex');
        visitorCard.dataset.cityName = visitorCity.name;
        visitorCard.dataset.timezone = visitorCity.timeZone;
        const titleEl = visitorCard.querySelector<HTMLElement>('[data-city-title]');
        if (titleEl) titleEl.textContent = visitorCity.name;
      } else {
        visitorCard.hidden = true;
        visitorCard.classList.remove('flex');
      }
    }

    allCards.forEach((card) => {
      const defName = card.dataset.defaultCity;
      if (defName) {
        const dup = Boolean(visitorCity && defName === visitorCity.name && card.dataset.timezone === visitorCity.timeZone);
        card.hidden = dup;
        card.classList.toggle('flex', !dup);
      }

      if (card.hidden) return;

      const tz = card.dataset.timezone || IST_TIMEZONE;
      const isDelhi = card.dataset.isDelhi === 'true';
      const digitalEl = card.querySelector<HTMLElement>('[data-digital-time]');
      if (digitalEl) digitalEl.textContent = formatTimeInZone(tz, now);

      const hms = getZoneHourMinuteSecond(tz, now);
      const statusEl = card.querySelector<HTMLElement>('[data-clock-status]');

      if (statusEl) {
        if (isDelhi) {
          const workingNow = hms.hour >= 13 && hms.hour < 22;
          statusEl.textContent = workingNow ? 'Working now' : 'Working 1 to 10 PM';
        } else {
          const cityObj = WORLD_CITIES.find((c) => c.timeZone === tz && c.name === card.dataset.cityName) || {
            name: card.dataset.cityName || tz,
            country: '',
            timeZone: tz,
            lat: 0,
            lng: 0,
            pop: 0,
          };
          statusEl.textContent = getCityStatus(cityObj, now).cardStatus;
        }
      }

      const secDeg = hms.second * 6;
      const minDeg = hms.minute * 6 + hms.second * 0.1;
      const hrDeg = (hms.hour % 12) * 30 + hms.minute * 0.5;
      const setRot = (selector: string, deg: number) => {
        const line = card.querySelector<SVGLineElement>(selector);
        if (line) line.setAttribute('transform', `rotate(${deg.toFixed(1)} 28 28)`);
      };
      setRot('[data-hand="hour"]', hrDeg);
      setRot('[data-hand="minute"]', minDeg);
      setRot('[data-hand="second"]', secDeg);
    });
  };

  const selectCity = (city: WorldCity, centerGlobe = true) => {
    visitorCity = city;
    try {
      localStorage.setItem('vd-visitor-city-json', JSON.stringify(city));
    } catch {}
    if (input) input.value = city.name;
    currentArcs = arcCities();
    if (centerGlobe) {
      const rot = computeTargetRotation(city);
      if (reduced) {
        rotLng = rot.rotLng;
        rotLat = rot.rotLat;
        drawGlobeFrame();
      } else {
        targetRotLng = rot.rotLng;
        targetRotLat = rot.rotLat;
      }
    }
    if (replyEl) replyEl.textContent = getCityStatus(city, new Date()).reply;
    renderClocks();
  };

  // Combobox state with arrow keys + Enter + Escape
  let currentMatches: WorldCity[] = [];
  let activeIndex = -1;

  const updateActiveOption = (nextIdx: number) => {
    if (!listEl || !input) return;
    const opts = Array.from(listEl.querySelectorAll<HTMLElement>('[role="option"]'));
    if (!opts.length) {
      activeIndex = -1;
      input.setAttribute('aria-activedescendant', '');
      return;
    }
    activeIndex = ((nextIdx % opts.length) + opts.length) % opts.length;
    opts.forEach((opt, i) => {
      const on = i === activeIndex;
      opt.setAttribute('aria-selected', String(on));
      opt.classList.toggle('bg-[var(--accent)]', on);
      opt.classList.toggle('text-[#0B0C0E]', on);
    });
    const activeOpt = opts[activeIndex];
    input.setAttribute('aria-activedescendant', activeOpt.id);
    activeOpt.scrollIntoView({ block: 'nearest' });
  };

  const closeList = () => {
    listEl?.classList.add('hidden');
    input?.setAttribute('aria-expanded', 'false');
    input?.setAttribute('aria-activedescendant', '');
    activeIndex = -1;
  };

  let suggestSeq = 0;

  const renderSuggestions = async (query: string) => {
    if (!listEl || !input) return;
    const seq = ++suggestSeq;
    const pool = cachedAllCities || (await loadAllCitiesOnFocus());
    if (seq !== suggestSeq) return;
    currentMatches = searchCities(query, pool, 8);
    activeIndex = -1;

    if (!currentMatches.length) {
      listEl.replaceChildren();
      closeList();
      return;
    }

    const fragment = document.createDocumentFragment();
    currentMatches.forEach((c, idx) => {
      const li = document.createElement('li');
      li.id = `city-opt-${idx}`;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', 'false');
      li.className =
        'flex min-h-[46px] cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2 text-sm text-[#F1EFEA] hover:bg-[var(--accent)] hover:text-[#0B0C0E]';

      const left = document.createElement('span');
      left.className = 'font-medium';
      left.textContent = `${c.name}, ${c.country}`;

      const right = document.createElement('span');
      right.className = 'font-mono text-xs opacity-75 shrink-0 tabular-nums';
      right.textContent = formatTimeInZone(c.timeZone);

      li.appendChild(left);
      li.appendChild(right);

      li.addEventListener('mousedown', (e) => {
        e.preventDefault();
        selectCity(c, true);
        closeList();
      });
      fragment.appendChild(li);
    });

    listEl.replaceChildren(fragment);
    listEl.classList.remove('hidden');
    input.setAttribute('aria-expanded', 'true');
  };

  // Lazy load ~7,300 cities JSON ONLY on first focus
  input?.addEventListener(
    'focus',
    () => {
      const q = visitorCity && input.value === visitorCity.name ? '' : input.value;
      renderSuggestions(q);
    },
    { signal }
  );

  input?.addEventListener(
    'input',
    () => {
      renderSuggestions(input.value);
    },
    { signal }
  );

  input?.addEventListener(
    'keydown',
    (e) => {
      const open = input.getAttribute('aria-expanded') === 'true';
      if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        renderSuggestions(input.value);
        return;
      }
      if (!open) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        updateActiveOption(activeIndex < 0 ? 0 : activeIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        updateActiveOption(activeIndex <= 0 ? currentMatches.length - 1 : activeIndex - 1);
      } else if (e.key === 'Enter' && activeIndex >= 0 && currentMatches[activeIndex]) {
        e.preventDefault();
        selectCity(currentMatches[activeIndex], true);
        closeList();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeList();
      }
    },
    { signal }
  );

  input?.addEventListener(
    'blur',
    () => {
      window.setTimeout(closeList, 160);
    },
    { signal }
  );

  form?.addEventListener(
    'submit',
    async (e) => {
      e.preventDefault();
      const raw = input?.value.trim() || '';
      closeList();
      if (!raw) {
        if (replyEl) replyEl.textContent = 'Not on my list yet. Try the nearest big city.';
        return;
      }
      const pool = cachedAllCities || (await loadAllCitiesOnFocus());
      const matches = searchCities(raw, pool, 1);
      if (matches[0]) {
        selectCity(matches[0], true);
      } else if (replyEl) {
        replyEl.textContent = 'Not on my list yet. Try the nearest big city.';
      }
    },
    { signal }
  );

  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries.some((e) => e.isIntersecting);
      inViewport = visible;
      if (visible) {
        loadLandDots();
        if (reduced) {
          drawGlobeFrame();
        } else if (!rafId) {
          rafId = window.requestAnimationFrame(animate);
        }
      }
    },
    { rootMargin: '220px 0px' }
  );
  io.observe(section);

  const onResize = () => {
    resizeCanvas();
    drawGlobeFrame();
  };
  window.addEventListener('resize', onResize, { passive: true, signal });

  // Apply initial state (if Asia/Kolkata and nothing saved, reply stays India message and no You card)
  if (visitorCity) {
    selectCity(visitorCity, false);
  } else {
    if (replyEl) replyEl.textContent = initialReply;
    renderClocks();
  }

  if (reduced) drawGlobeFrame();
  const clockInterval = window.setInterval(renderClocks, 1000);

  cleanupHours = () => {
    ac.abort();
    if (rafId) window.cancelAnimationFrame(rafId);
    window.clearInterval(clockInterval);
    io.disconnect();
  };
}
