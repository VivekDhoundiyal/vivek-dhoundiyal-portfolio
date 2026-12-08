const assert = require('node:assert/strict')

async function runTests() {
  const {
    formatTimezoneCity,
    formatTimeInZone,
    computeTimezoneOverlap,
  } = await import('../lib/timezone.js')

  // 1. City extraction
  assert.equal(formatTimezoneCity('Asia/Kolkata'), 'Delhi')
  assert.equal(formatTimezoneCity('Asia/Calcutta'), 'Delhi')
  assert.equal(formatTimezoneCity('Europe/London'), 'London')
  assert.equal(formatTimezoneCity('America/New_York'), 'New York')

  // 2. Fixed timestamp formatting in IST (2026-06-15T08:44:00Z => 2:14 PM IST, 9:44 AM BST)
  const sampleDate = new Date('2026-06-15T08:44:00Z')
  assert.equal(formatTimeInZone(sampleDate, 'Asia/Kolkata'), '2:14 PM')
  assert.equal(formatTimeInZone(sampleDate, 'Europe/London'), '9:44 AM')

  // 3. Working window "Anytime" (0..24 IST) overlaps full 9h visitor workday (09:00-18:00)
  for (const tz of ['Europe/London', 'America/New_York', 'America/Los_Angeles', 'Asia/Singapore', 'Asia/Kolkata']) {
    const res = computeTimezoneOverlap({
      now: sampleDate,
      visitorTimeZone: tz,
      vivekStartHour: 0,
      vivekEndHour: 24,
    })
    assert.equal(res.overlapHours, 9, `Expected 9h overlap for ${tz} with Anytime window, got ${res.overlapHours}`)
    assert.equal(res.isAnytime, true)
    assert.equal(res.slots.length, 96)
  }

  // 4. Bounded window math check (e.g. 10:00-22:00 IST vs Europe/London BST UTC+1 in June)
  // BST (UTC+1) 09:00-18:00 == UTC 08:00-17:00 == IST (UTC+5:30) 13:30-22:30
  // Overlap with IST 10:00-22:00 == IST 13:30-22:00 == 8.5 hours
  const boundedLondon = computeTimezoneOverlap({
    now: sampleDate,
    visitorTimeZone: 'Europe/London',
    vivekStartHour: 10,
    vivekEndHour: 22,
  })
  assert.equal(boundedLondon.overlapHours, 8.5, `Expected 8.5h bounded overlap for London BST, got ${boundedLondon.overlapHours}`)

  // 5. Same timezone detection
  const sameTz = computeTimezoneOverlap({
    now: sampleDate,
    visitorTimeZone: 'Asia/Kolkata',
  })
  assert.equal(sameTz.sameTimezone, true)

  console.log('ALL TIMEZONE UNIT TESTS PASSED (5 assertions suites)')
}

runTests().catch((err) => {
  console.error(err)
  process.exit(1)
})
