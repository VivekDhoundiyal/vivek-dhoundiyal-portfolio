const assert = require('node:assert/strict')

async function runTests() {
  const { calculatePipelineFunnel, validateFunnelInputs } = await import('../lib/pipelineMath.js')

  // 1. Clean exact division case
  // $25k quota / $5k ACV = 5 deals
  // 25% win rate -> 20 opps
  // 50% meeting->opp -> 40 meetings
  // 10% reply rate -> 400 accounts/month
  const exact = calculatePipelineFunnel({
    monthlyQuotaUsd: 25000,
    averageDealSizeUsd: 5000,
    winRatePct: 25,
    meetingToOppPct: 50,
    replyRatePct: 10,
  })
  assert.equal(exact.valid, true)
  assert.equal(exact.stages.dealsPerMonth, 5)
  assert.equal(exact.stages.opportunitiesPerMonth, 20)
  assert.equal(exact.stages.meetingsPerMonth, 40)
  assert.equal(exact.stages.accountsPerMonth, 400)
  assert.equal(exact.stages.weeklyAccountsToContact, 100)

  // 2. Non-divisible ceiling check
  const fractional = calculatePipelineFunnel({
    monthlyQuotaUsd: 10000,
    averageDealSizeUsd: 3000,
    winRatePct: 20,
    meetingToOppPct: 40,
    replyRatePct: 15,
  })
  assert.equal(fractional.valid, true)
  assert.equal(fractional.stages.dealsPerMonth, 4) // ceil(3.33)
  assert.equal(fractional.stages.opportunitiesPerMonth, 17) // ceil(16.666)
  assert.equal(fractional.stages.meetingsPerMonth, 42) // ceil(41.666)
  assert.equal(fractional.stages.accountsPerMonth, 278) // ceil(277.777)

  // 3. Invalid boundary checks
  const badZero = validateFunnelInputs({
    monthlyQuotaUsd: 0,
    averageDealSizeUsd: -100,
    winRatePct: 120,
    meetingToOppPct: 0,
    replyRatePct: 15,
  })
  assert.equal(badZero.valid, false)
  assert.ok(badZero.errors.monthlyQuotaUsd)
  assert.ok(badZero.errors.averageDealSizeUsd)
  assert.ok(badZero.errors.winRatePct)
  assert.ok(badZero.errors.meetingToOppPct)
  assert.equal(badZero.errors.replyRatePct, undefined)

  console.log('ALL PIPELINE MATH UNIT TESTS PASSED')
}

runTests().catch((err) => {
  console.error(err)
  process.exit(1)
})
