/**
 * Cloudflare Pages Function: /api/auth
 * Edge Runtime - Fail-closed authentication with D1 rate limiting & session persistence
 */

import {
  COOKIE_NAME,
  parseCookies,
  timingSafeEqualStr,
  sha256Hex,
  getEdgeAuthConfig,
  signToken
} from '../../lib/cf-auth.js'

const MAX_ATTEMPTS = 5
const LOCKOUT_SECONDS = 60

export async function onRequestGet() {
  // Fail closed unconditionally: GET /api/auth must NEVER auto-authenticate
  return new Response(JSON.stringify({ authenticated: false }), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store, no-cache, must-revalidate'
    }
  })
}

export async function onRequestPost(context) {
  const { request, env } = context
  const url = new URL(request.url)
  const db = env?.DB

  const { targetEmail, expectedPassword, secret } = getEdgeAuthConfig(env)

  // Handle Logout
  if (url.searchParams.get('action') === 'logout') {
    const cookies = parseCookies(request.headers.get('Cookie'))
    const sessionToken = cookies[COOKIE_NAME]
    if (db && sessionToken) {
      try {
        const tokenHash = await sha256Hex(sessionToken)
        await db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').bind(tokenHash).run()
      } catch {
        // Silent in production
      }
    }
    return new Response(JSON.stringify({ success: true, message: 'Logged out successfully' }), {
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0; Secure`
      }
    })
  }

  // Fail closed if admin credentials or signing secret are not configured in environment
  if (!expectedPassword || !secret) {
    return new Response(JSON.stringify({
      error: 'Administrator authentication is not configured in server environment.'
    }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  // Handle Login
  const clientIp = request.headers.get('CF-Connecting-IP') || '127.0.0.1'

  // 1. D1 Rate Limiting Check
  if (db) {
    try {
      const rateRow = await db.prepare('SELECT attempts, locked_until FROM rate_limits WHERE ip_key = ?').bind(clientIp).first()
      const now = Date.now()
      if (rateRow && rateRow.locked_until > now) {
        const retryAfterSec = Math.ceil((rateRow.locked_until - now) / 1000)
        return new Response(JSON.stringify({
          error: `Too many failed attempts. Account locked temporarily for ${retryAfterSec}s to prevent brute-force attacks.`
        }), {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': String(retryAfterSec)
          }
        })
      }
    } catch {
      // Silent in production
    }
  }

  let body = {}
  try {
    body = await request.json()
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON request body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  const { email, password } = body || {}
  const receivedEmail = (email && typeof email === 'string') ? email.toLowerCase().trim() : ''
  const receivedPassword = (password && typeof password === 'string') ? password.trim() : ''

  const isEmailValid = receivedEmail.length > 0 && receivedEmail === targetEmail
  const isPasswordValid = receivedPassword.length > 0 && (
    await timingSafeEqualStr(receivedPassword, expectedPassword)
  )

  if (!isEmailValid || !isPasswordValid) {
    // Record failed attempt in D1 rate_limits (reset count when prior lockout expired)
    if (db) {
      try {
        const now = Date.now()
        const lockoutTime = now + (LOCKOUT_SECONDS * 1000)
        await db.prepare(`
          INSERT INTO rate_limits (ip_key, attempts, last_attempt_at, locked_until)
          VALUES (?1, 1, ?2, 0)
          ON CONFLICT(ip_key) DO UPDATE SET
            attempts = CASE WHEN locked_until > 0 AND ?2 > locked_until THEN 1 ELSE attempts + 1 END,
            last_attempt_at = ?2,
            locked_until = CASE
              WHEN locked_until > 0 AND ?2 > locked_until THEN 0
              WHEN attempts + 1 >= ?3 THEN ?4
              ELSE 0
            END
        `).bind(clientIp, now, MAX_ATTEMPTS, lockoutTime).run()
      } catch {
        // Silent in production
      }
    }

    return new Response(JSON.stringify({
      error: 'Invalid email or administrator passphrase.'
    }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  // Success: Clear D1 rate limits
  if (db) {
    try {
      await db.prepare('DELETE FROM rate_limits WHERE ip_key = ?').bind(clientIp).run()
    } catch {
      // Silent in production
    }
  }

  // Issue session token valid for 4 hours
  const now = Date.now()
  const exp = now + 4 * 60 * 60 * 1000
  const payload = {
    email: targetEmail,
    exp
  }
  const sessionToken = await signToken(payload, secret)

  // Store session in D1 admin_sessions table
  if (db) {
    try {
      const tokenHash = await sha256Hex(sessionToken)
      await db.prepare(`
        INSERT INTO admin_sessions (token_hash, email, created_at, expires_at)
        VALUES (?1, ?2, ?3, ?4)
      `).bind(tokenHash, targetEmail, now, exp).run()
    } catch {
      // Silent in production
    }
  }

  return new Response(JSON.stringify({
    success: true,
    user: targetEmail
  }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': `${COOKIE_NAME}=${sessionToken}; Path=/; HttpOnly; SameSite=Strict; Max-Age=14400; Secure`
    }
  })
}
