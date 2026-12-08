import React from 'react'
import { isDevEnvironment } from '../lib/placeholders'

/**
 * Renders a highlighted inline placeholder badge ONLY in development (`next dev`).
 * Returns null in production builds so no placeholder text can ever ship to production.
 */
export default function DevPlaceholder({ label, className = '' }) {
  if (!isDevEnvironment()) return null

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-md border border-amber-500 bg-amber-100 text-amber-950 font-mono text-xs font-medium ${className}`}
      data-dev-placeholder="true"
    >
      {label}
    </span>
  )
}
