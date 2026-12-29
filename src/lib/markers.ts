export const MARKER_PATTERN = /\[(ADD|MY STORY):\s*[^\]]+\]/;

export function hasMarker(value?: string | null): boolean {
  if (!value) return false;
  return MARKER_PATTERN.test(value);
}

/**
 * In production builds, returns null for any unresolved [ADD: ...] or [MY STORY: ...] marker
 * so nothing renders in the DOM. In development, returns the marker text for visual inspection.
 */
export function resolveValue(value?: string | null): string | null {
  if (!value) return null;
  if (hasMarker(value)) {
    return import.meta.env.DEV ? value : null;
  }
  return value;
}

export function isDevMarker(value?: string | null): boolean {
  return Boolean(import.meta.env.DEV && hasMarker(value));
}
