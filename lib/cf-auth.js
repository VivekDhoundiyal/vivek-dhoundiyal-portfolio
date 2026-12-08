/**
 * Shared Cloudflare Pages Edge Authentication & Session Helpers
 * Uses Web Crypto API & Cloudflare D1 bindings.
 */

export const DEFAULT_ADMIN_EMAIL = 'vivekdhoundiyal2901@gmail.com'
export const COOKIE_NAME = 'vd_admin_session'

export function parseCookies(cookieHeader) {
  const list = {}
  if (!cookieHeader) return list
  cookieHeader.split(';').forEach(cookie => {
    const [namePart, ...rest] = cookie.split('=')
    const name = namePart?.trim()
    if (!name) return
    const rawValue = rest.join('=').trim()
    try {
      list[name] = decodeURIComponent(rawValue)
    } catch {
      list[name] = rawValue
    }
  })
  return list
}

export async function timingSafeEqualStr(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const encoder = new TextEncoder()
  const aBuf = encoder.encode(a)
  const bBuf = encoder.encode(b)
  if (aBuf.byteLength !== bBuf.byteLength) return false
  let mismatch = 0
  for (let i = 0; i < aBuf.byteLength; i++) {
    mismatch |= aBuf[i] ^ bBuf[i]
  }
  return mismatch === 0
}

export async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str))
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

export function getEdgeAuthConfig(env) {
  const targetEmail = (env?.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).toLowerCase().trim()
  const rawExpectedPassword = env?.ADMIN_PASSWORD || ''
  const expectedPassword = (typeof rawExpectedPassword === 'string' ? rawExpectedPassword : '')
    .replace(/^["']|["']$/g, '')
    .trim()
  const rawSecret = env?.SESSION_SECRET || env?.ADMIN_SECRET || ''
  const secret = (typeof rawSecret === 'string' ? rawSecret : '')
    .replace(/^["']|["']$/g, '')
    .trim()

  return {
    targetEmail,
    expectedPassword,
    // Fail closed if no secret is provisioned in environment
    secret
  }
}

export async function signToken(payload, secret) {
  if (!secret) throw new Error('SESSION_SECRET is not configured')
  const enc = new TextEncoder()
  const payloadB64 = btoa(JSON.stringify(payload))
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sigBuffer = await crypto.subtle.sign('HMAC', key, enc.encode(payloadB64))
  const sigB64 = btoa(String.fromCharCode(...new Uint8Array(sigBuffer)))
  return `${payloadB64}.${sigB64}`
}

export async function verifyToken(token, secret) {
  if (!token || !secret) return null
  try {
    const [payloadB64, signatureB64] = token.split('.')
    if (!payloadB64 || !signatureB64) return null
    const payloadJson = atob(payloadB64)
    const payload = JSON.parse(payloadJson)
    if (!payload.exp || Date.now() > payload.exp) return null

    const enc = new TextEncoder()
    const key = await crypto.subtle.importKey(
      'raw',
      enc.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    )
    const sigBytes = Uint8Array.from(atob(signatureB64), c => c.charCodeAt(0))
    const valid = await crypto.subtle.verify('HMAC', key, sigBytes, enc.encode(payloadB64))
    return valid ? payload : null
  } catch {
    return null
  }
}

export async function isSessionActive(request, env) {
  const db = env?.DB
  const { targetEmail, secret } = getEdgeAuthConfig(env)

  // Check Cloudflare Access Zero Trust header if deployed behind Cloudflare Access
  const cfEmail = request.headers.get('Cf-Access-Authenticated-User-Email')
  if (cfEmail) {
    return cfEmail.toLowerCase().trim() === targetEmail
  }

  const cookies = parseCookies(request.headers.get('Cookie'))
  const token = cookies[COOKIE_NAME]
  if (!token || !db || !secret) return false

  const verified = await verifyToken(token, secret)
  if (!verified || verified.email?.toLowerCase() !== targetEmail) return false

  try {
    const tokenHash = await sha256Hex(token)
    const sessionRow = await db
      .prepare('SELECT email, expires_at FROM admin_sessions WHERE token_hash = ?')
      .bind(tokenHash)
      .first()
    if (sessionRow && sessionRow.expires_at >= Date.now()) {
      return true
    }
  } catch {
    return false
  }
  return false
}
