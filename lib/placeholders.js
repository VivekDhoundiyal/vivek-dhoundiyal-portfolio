/**
 * Environment-aware placeholder handling (Condition 7).
 * Unfilled `[ADD: ...]` strings must never render in production builds;
 * in development they render with high-visibility highlighting for authoring.
 */

export function isUnfilledPlaceholder(value) {
  if (value === null || value === undefined) return true
  const trimmed = String(value).trim()
  if (!trimmed) return true
  return /\[ADD:[^\]]*\]/i.test(trimmed) || trimmed === '#'
}

export function isDevEnvironment() {
  return process.env.NODE_ENV !== 'production'
}
