/**
 * Pure time-zone calculation utilities for the Delhi IST <-> Visitor overlap widget.
 * Uses 15-minute slots across a 24h cycle (96 slots) to handle fractional UTC offsets
 * such as Asia/Kolkata (UTC+5:30).
 */

export const VIVEK_TIMEZONE = 'Asia/Kolkata'
export const VIVEK_CITY = 'Delhi'
export const SLOTS_PER_HOUR = 4
export const TOTAL_SLOTS = 24 * SLOTS_PER_HOUR // 96 slots (15-min intervals)

/**
 * Extracts a human-readable city label from an IANA timezone string.
 * Maps Asia/Kolkata and Asia/Calcutta to "Delhi".
 */
export function formatTimezoneCity(timeZone) {
  if (!timeZone || typeof timeZone !== 'string') return 'Local'
  if (timeZone === 'Asia/Kolkata' || timeZone === 'Asia/Calcutta') return VIVEK_CITY
  const parts = timeZone.split('/')
  const cityRaw = parts[parts.length - 1] || timeZone
  return cityRaw.replace(/_/g, ' ')
}

/**
 * Formats a Date in a given IANA timezone as concise 12-hour time (e.g. "2:14 PM").
 */
export function formatTimeInZone(date, timeZone) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date)
  } catch {
    return '—'
  }
}

/**
 * Returns local decimal hour (0 <= h < 24) and hour/minute tuple in the given IANA timezone.
 */
export function getLocalClockInZone(date, timeZone) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
    }).formatToParts(date)
    const hourPart = parts.find((p) => p.type === 'hour')?.value || '0'
    const minPart = parts.find((p) => p.type === 'minute')?.value || '0'
    const hour = parseInt(hourPart, 10) % 24
    const minute = parseInt(minPart, 10) % 60
    return {
      hour,
      minute,
      decimalHour: hour + minute / 60,
    }
  } catch {
    const utcHour = date.getUTCHours()
    const utcMin = date.getUTCMinutes()
    return {
      hour: utcHour,
      minute: utcMin,
      decimalHour: utcHour + utcMin / 60,
    }
  }
}

/**
 * Checks if decimal hour `h` (in 0..24) falls inside `[start, end)` supporting midnight wrap-around.
 * If start === 0 && end === 24 (Anytime), every hour matches.
 */
export function isHourInWindow(decimalHour, startHour, endHour) {
  const norm = ((decimalHour % 24) + 24) % 24
  if (startHour === 0 && endHour === 24) return true
  if (startHour < endHour) {
    return norm >= startHour && norm < endHour
  }
  // Wrap-around window (e.g. 22:00 to 06:00)
  return norm >= startHour || norm < endHour
}

/**
 * Builds 96 quarter-hour UTC slots from `referenceDate` midnight UTC and computes overlap
 * between Vivek's Delhi working window and the visitor's 09:00-18:00 local window.
 */
export function computeTimezoneOverlap({
  now = new Date(),
  visitorTimeZone = 'America/New_York',
  vivekStartHour = 0, // Anytime (Condition 9)
  vivekEndHour = 24,
  visitorStartHour = 9,
  visitorEndHour = 18,
} = {}) {
  const delhiTime = formatTimeInZone(now, VIVEK_TIMEZONE)
  const visitorCity = formatTimezoneCity(visitorTimeZone)
  const visitorTime = formatTimeInZone(now, visitorTimeZone)

  // Compute exact 15-min UTC reference base at start of current UTC day
  const utcDayBase = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
    0,
    0,
    0,
    0
  )

  const slots = []
  let overlapSlotCount = 0

  for (let i = 0; i < TOTAL_SLOTS; i++) {
    const slotDate = new Date(utcDayBase + i * 15 * 60 * 1000)
    const vivekClock = getLocalClockInZone(slotDate, VIVEK_TIMEZONE)
    const visitorClock = getLocalClockInZone(slotDate, visitorTimeZone)

    const vivekActive = isHourInWindow(vivekClock.decimalHour, vivekStartHour, vivekEndHour)
    const visitorActive = isHourInWindow(visitorClock.decimalHour, visitorStartHour, visitorEndHour)
    const overlap = vivekActive && visitorActive
    if (overlap) overlapSlotCount += 1

    slots.push({
      index: i,
      vivekActive,
      visitorActive,
      overlap,
      visitorHour: visitorClock.hour,
    })
  }

  // Reorder bar slots left-to-right relative to visitor's local 00:00 -> 24:00
  const orderedVisitorSlots = [...slots].sort((a, b) => {
    const aStart = getLocalClockInZone(new Date(utcDayBase + a.index * 15 * 60 * 1000), visitorTimeZone).decimalHour
    const bStart = getLocalClockInZone(new Date(utcDayBase + b.index * 15 * 60 * 1000), visitorTimeZone).decimalHour
    return aStart - bStart
  })

  const overlapHours = Math.round((overlapSlotCount / SLOTS_PER_HOUR) * 10) / 10
  const sameTimezone =
    formatTimezoneCity(visitorTimeZone) === VIVEK_CITY &&
    getLocalClockInZone(now, visitorTimeZone).decimalHour ===
      getLocalClockInZone(now, VIVEK_TIMEZONE).decimalHour

  return {
    delhiTime,
    delhiCity: VIVEK_CITY,
    visitorTime,
    visitorCity,
    visitorTimeZone,
    sameTimezone,
    overlapHours,
    isAnytime: vivekStartHour === 0 && vivekEndHour === 24,
    slots: orderedVisitorSlots,
  }
}
