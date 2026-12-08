/**
 * Cloudflare Pages Function: /api/revisions
 * Edge Runtime - Revision History and 1-Click Rollback
 */

import { isSessionActive } from '../../lib/cf-auth.js'

export async function onRequestGet(context) {
  const { request, env } = context
  const db = env?.DB

  const active = await isSessionActive(request, env)
  if (!active) {
    return new Response(JSON.stringify({ error: 'Unauthorized: Admin authentication required' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  if (!db) {
    return new Response(JSON.stringify([]), {
      headers: { 'Content-Type': 'application/json' }
    })
  }

  try {
    const stmt = db.prepare(`
      SELECT id, version_number, note, created_at, created_by
      FROM revisions
      ORDER BY created_at DESC
      LIMIT 50
    `)
    const result = await stmt.all()
    return new Response(JSON.stringify(result.results || []), {
      headers: { 'Content-Type': 'application/json' }
    })
  } catch {
    return new Response(JSON.stringify([]), {
      headers: { 'Content-Type': 'application/json' }
    })
  }
}

export async function onRequestPost(context) {
  const { request, env } = context
  const db = env?.DB

  const active = await isSessionActive(request, env)
  if (!active) {
    return new Response(JSON.stringify({ error: 'Unauthorized: Admin authentication required' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  let body = {}
  try {
    body = await request.json()
  } catch {}

  const { revisionId } = body
  if (!revisionId) {
    return new Response(JSON.stringify({ error: 'Missing revisionId' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  if (!db) {
    return new Response(JSON.stringify({ error: 'Database uninitialized' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  try {
    const row = await db.prepare('SELECT content, version_number FROM revisions WHERE id = ?').bind(revisionId).first()
    if (!row || !row.content) {
      return new Response(JSON.stringify({ error: 'Revision not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    const now = Date.now()
    await db.prepare(`
      UPDATE site_content
      SET draft_content = ?1,
          updated_at = ?2
      WHERE id = 'active'
    `).bind(row.content, now).run()

    return new Response(JSON.stringify({
      success: true,
      message: `Restored Version ${row.version_number} to Draft mode`,
      restoredVersion: row.version_number,
      content: JSON.parse(row.content)
    }), {
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}
