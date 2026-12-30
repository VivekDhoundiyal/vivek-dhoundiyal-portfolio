import { DEFAULT_CITY_NAMES, DELHI_CITY, WORLD_CITIES, findCityForTimeZone, type WorldCity } from '../data/cities';
import { calculateTimezoneOverlap, formatTimeInZone, getTimezoneOffsetMinutes, IST_TIMEZONE } from '../lib/timezone';

type LatLng = [number, number];

let cleanupHours: (() => void) | null = null;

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
  // Yaw around Y axis (rotLng)
  const cosY = Math.cos(rotLngRad);
  const sinY = Math.sin(rotLngRad);
  const x1 = x * cosY + z * sinY;
  const z1 = -x * sinY + z * cosY;

  // Pitch around X axis (rotLat)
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

  const canvas = document.getElementById('hours-globe-canvas') as HTMLCanvasElement | null;
  const input = document.getElementById('city-picker-input') as HTMLInputElement | null;
  const form = document.getElementById('city-picker-form') as HTMLFormElement | null;
  const listEl = document.getElementById('city-autocomplete-list');
  const replyEl = document.getElementById('city-picker-reply');
  const clocksGrid = document.getElementById('analog-clocks-grid');
  const section = document.getElementById('hours');
  if (!canvas || !section || !clocksGrid) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let accentHex = '#C5F82A';
  let accentRgb = '197, 248, 42';

  const syncAccent = () => {
    const cs = getComputedStyle(document.documentElement);
    const hex = cs.getPropertyValue('--accent').trim();
    const rgb = cs.getPropertyValue('--accent-rgb').trim();
    if (hex) accentHex = hex;
    if (rgb) accentRgb = rgb;
  };
  syncAccent();

  // State
  let landDots: Array<[number, number, number]> = [];
  let selectedCity: WorldCity = findCityForTimeZone(
    (() => {
      try {
        const saved = localStorage.getItem('vd-visitor-city');
        if (saved) {
          const found = WORLD_CITIES.find((c) => c.name === saved);
          if (found) return found.timeZone;
        }
        return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York';
      } catch {
        return 'America/New_York';
      }
    })()
  );

  // Override initial saved exact match
  try {
    const saved = localStorage.getItem('vd-visitor-city');
    const savedMatch = saved ? WORLD_CITIES.find((c) => c.name === saved) : null;
    if (savedMatch) selectedCity = savedMatch;
  } catch {}

  const computeMidpointRotation = (city: WorldCity) => {
    const [dx, dy, dz] = latLngToCartesian(DELHI_CITY.lat, DELHI_CITY.lng);
    const [cx, cy, cz] = latLngToCartesian(city.lat, city.lng);
    const mx = dx + cx;
    const my = dy + cy;
    const mz = dz + cz;
    const midLng = Math.atan2(mx, mz);
    const horiz = Math.hypot(mx, mz);
    const midLat = Math.atan2(my, horiz);
    return {
      rotLng: -midLng,
      rotLat: Math.max(-0.85, Math.min(0.85, midLat * 0.72)),
    };
  };

  let { rotLng, rotLat } = computeMidpointRotation(selectedCity);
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

  // Prepare arcs to Delhi -> defaults + selected city
  const arcCities = () => {
    const base = DEFAULT_CITY_NAMES.map((n) => WORLD_CITIES.find((c) => c.name === n)!);
    if (!base.some((c) => c.name === selectedCity.name)) {
      base.push(selectedCity);
    }
    return base.map((c) => ({
      city: c,
      pts: buildSlerpArc([DELHI_CITY.lat, DELHI_CITY.lng], [c.lat, c.lng]),
      isVisitor: c.name === selectedCity.name,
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

  // Fetch build-time land dots lazily when section approaches viewport
  let loadedLand = false;
  const loadLandDots = async () => {
    if (loadedLand) return;
    loadedLand = true;
    try {
      const res = await fetch('/data/land.json');
      if (!res.ok) return;
      const pairs = (await res.json()) as Array<[number, number]>;
      landDots = pairs.map(([lat, lng]) => latLngToCartesian(lat, lng));
      drawGlobeFrame(true);
    } catch {}
  };

  function drawGlobeFrame(singleShot = false) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const r = Math.min(width, height) * 0.42;

    // Outer ambient glow + dark radial sphere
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

    // Accent sphere rim
    ctx.strokeStyle = `rgba(${accentRgb}, 0.32)`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Draw landmass dots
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

    // Draw progressively animated lifted great-circle arcs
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
      ctx.strokeStyle = arc.isVisitor
        ? accentHex
        : `rgba(${accentRgb}, 0.28)`;
      ctx.lineWidth = arc.isVisitor ? 2.5 : 1.05;
      ctx.stroke();
    }

    // Delhi pin ("Delhi · me")
    const [dx0, dy0, dz0] = latLngToCartesian(DELHI_CITY.lat, DELHI_CITY.lng);
    const [dx, dy, dz] = rotatePoint(dx0, dy0, dz0, rotLng, rotLat);
    if (dz > 0) {
      const dsx = cx + dx * r;
      const dsy = cy - dy * r;
      const ringR = 5 + ((pulsePhase % 1) * 11);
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
    const [vx0, vy0, vz0] = latLngToCartesian(selectedCity.lat, selectedCity.lng);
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
      ctx.fillText(`${selectedCity.name} · you`, vsx + 8, vsy + 14);
    }

    if (singleShot) return;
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
        // Shortest angular interpolation on Y axis
        let dLng = targetRotLng - rotLng;
        while (dLng > Math.PI) dLng -= Math.PI * 2;
        while (dLng < -Math.PI) dLng += Math.PI * 2;
        const dLat = targetRotLat - rotLat;
        rotLng += dLng * 0.07;
        rotLat += dLat * 0.07;
        if (Math.abs(dLng) < 0.004 && Math.abs(dLat) < 0.004) {
          targetRotLng = null;
          targetRotLat = null;
        }
      } else {
        rotLng += 0.0022;
      }
    }

    drawGlobeFrame(true);
    rafId = window.requestAnimationFrame(animate);
  };

  // Pointer drag (mouse + touch)
  const onPointerDown = (e: PointerEvent) => {
    isDragging = true;
    targetRotLng = null;
    targetRotLat = null;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragRotLng = rotLng;
    dragRotLat = rotLat;
    canvas.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    rotLng = dragRotLng + dx * 0.0065;
    rotLat = Math.max(-0.88, Math.min(0.88, dragRotLat + dy * 0.0065));
    if (reduced) drawGlobeFrame(true);
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!isDragging) return;
    isDragging = false;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {}
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);

  // Analog Clocks + Reply text Updater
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
      cardStatus = delhiWorking ? 'Working now · same time zone' : 'Same time zone · flexible';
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
    const cards = Array.from(clocksGrid.querySelectorAll<HTMLElement>('[data-clock-card]'));

    // Build ordered list: Visitor city goes to card #1 slot after Delhi, remaining default cities deduplicated
    const nonDelhiDefaults = DEFAULT_CITY_NAMES.map((n) => WORLD_CITIES.find((c) => c.name === n)!);
    const orderedOtherCities = [
      selectedCity,
      ...nonDelhiDefaults.filter((c) => c.name !== selectedCity.name),
    ].slice(0, Math.max(0, cards.length - 1));

    cards.forEach((card, idx) => {
      const isDelhi = card.dataset.isDelhi === 'true';
      const city = isDelhi ? DELHI_CITY : orderedOtherCities[idx - 1];
      if (!city) return;

      const titleEl = card.querySelector<HTMLElement>('[data-city-title]');
      if (!isDelhi && titleEl) titleEl.textContent = city.name;

      const digitalEl = card.querySelector<HTMLElement>('[data-digital-time]');
      if (digitalEl) digitalEl.textContent = formatTimeInZone(city.timeZone, now);

      const statusEl = card.querySelector<HTMLElement>('[data-clock-status]');
      const hms = getZoneHourMinuteSecond(city.timeZone, now);

      if (statusEl) {
        if (isDelhi) {
          const workingNow = hms.hour >= 13 && hms.hour < 22;
          statusEl.textContent = workingNow ? 'Working now' : 'Working 1 to 10 PM';
        } else {
          statusEl.textContent = getCityStatus(city, now).cardStatus;
        }
      }

      // Analog SVG hands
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
    selectedCity = city;
    try {
      localStorage.setItem('vd-visitor-city', city.name);
    } catch {}
    if (input) input.value = city.name;
    currentArcs = arcCities();
    if (centerGlobe) {
      const mid = computeMidpointRotation(city);
      if (reduced) {
        rotLng = mid.rotLng;
        rotLat = mid.rotLat;
        drawGlobeFrame(true);
      } else {
        targetRotLng = mid.rotLng;
        targetRotLat = mid.rotLat;
      }
    }
    if (replyEl) replyEl.textContent = getCityStatus(city, new Date()).reply;
    renderClocks();
  };

  // Autocomplete UI
  const renderSuggestions = (query: string) => {
    if (!listEl || !input) return;
    const q = query.trim().toLowerCase();
    const matches = WORLD_CITIES.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 8);
    if (!matches.length) {
      listEl.innerHTML = '';
      listEl.classList.add('hidden');
      input.setAttribute('aria-expanded', 'false');
      return;
    }

    listEl.innerHTML = matches
      .map(
        (c) =>
          `<li role="option" data-city-opt="${c.name}" class="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl px-3.5 py-2 text-sm text-[#F1EFEA] hover:bg-[var(--accent)] hover:text-[#0B0C0E]"><span>${c.name}</span><span class="font-mono text-xs opacity-70">${formatTimeInZone(c.timeZone)}</span></li>`
      )
      .join('');
    listEl.classList.remove('hidden');
    input.setAttribute('aria-expanded', 'true');

    listEl.querySelectorAll<HTMLElement>('[data-city-opt]').forEach((li) => {
      li.addEventListener('mousedown', (e) => {
        e.preventDefault();
        const found = WORLD_CITIES.find((c) => c.name === li.dataset.cityOpt);
        if (found) {
          selectCity(found, true);
          listEl.classList.add('hidden');
          input.setAttribute('aria-expanded', 'false');
        }
      });
    });
  };

  input?.addEventListener('focus', () => renderSuggestions(input.value === selectedCity.name ? '' : input.value));
  input?.addEventListener('input', () => renderSuggestions(input.value));
  input?.addEventListener('blur', () => {
    window.setTimeout(() => {
      listEl?.classList.add('hidden');
      input?.setAttribute('aria-expanded', 'false');
    }, 150);
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const raw = input?.value.trim() || '';
    const q = raw.toLowerCase();
    const exact = WORLD_CITIES.find((c) => c.name.toLowerCase() === q);
    const partial = exact || WORLD_CITIES.find((c) => c.name.toLowerCase().includes(q));
    listEl?.classList.add('hidden');
    input?.setAttribute('aria-expanded', 'false');

    if (partial && q.length > 0) {
      selectCity(partial, true);
    } else if (replyEl) {
      replyEl.textContent = 'Not on my list yet. Try the nearest big city.';
    }
  });

  // Viewport observer pauses off-screen globe loop & triggers lazy /data/land.json fetch
  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries.some((e) => e.isIntersecting);
      inViewport = visible;
      if (visible) {
        loadLandDots();
        if (reduced) {
          drawGlobeFrame(true);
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
    drawGlobeFrame(true);
  };
  window.addEventListener('resize', onResize, { passive: true });

  // Live 1s clock ticks for analog second hands & status updates
  selectCity(selectedCity, false);
  if (reduced) drawGlobeFrame(true);
  const clockInterval = window.setInterval(renderClocks, 1000);

  cleanupHours = () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    window.clearInterval(clockInterval);
    io.disconnect();
    window.removeEventListener('resize', onResize);
  };
}
