import defaultSiteContent from '../../data/siteContent.json'
import { getEdgeAuthConfig, isSessionActive } from '../../lib/cf-auth.js'

async function ensureTableAndSeed(db, contentJsonStr, adminEmail) {
  try {
    await db.prepare(`
      CREATE TABLE IF NOT EXISTS site_content (
        id TEXT PRIMARY KEY DEFAULT 'active',
        published_content TEXT NOT NULL,
        draft_content TEXT NOT NULL,
        published_at INTEGER,
        updated_at INTEGER NOT NULL,
        published_by TEXT
      )
    `).run()

    const now = Date.now()
    await db.prepare(`
      INSERT INTO site_content (id, published_content, draft_content, updated_at, published_by)
      VALUES ('active', ?1, ?1, ?2, ?3)
      ON CONFLICT(id) DO NOTHING
    `).bind(contentJsonStr, now, adminEmail).run()
  } catch {
    // Silent in production
  }
}

export async function onRequestGet(context) {
  const { request, env } = context
  const url = new URL(request.url)
  const isPreview = url.searchParams.get('preview') === 'true'
  const isDraftRequest = url.searchParams.get('mode') === 'draft'
  const db = env?.DB
  const { targetEmail } = getEdgeAuthConfig(env)

  // 1. If draft or preview mode is requested, FAIL CLOSED: require valid admin authentication
  if (isPreview || isDraftRequest) {
    const active = await isSessionActive(request, env)

    if (!active) {
      return new Response(JSON.stringify({ error: 'Unauthorized: Admin authentication required' }), {
        status: 401,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store, no-cache, must-revalidate'
        }
      })
    }

    // Authenticated admin: serve draft content
    if (db) {
      try {
        const stmt = db.prepare('SELECT published_content, draft_content FROM site_content WHERE id = ?').bind('active')
        const row = await stmt.first()
        if (row && (row.draft_content || row.published_content)) {
          return new Response(row.draft_content || row.published_content, {
            status: 200,
            headers: {
              'Content-Type': 'application/json',
              'Cache-Control': 'no-store, must-revalidate',
              'X-Content-Mode': 'draft'
            }
          })
        }
      } catch {
        // Fall back to default content for draft
      }
    }

    return new Response(JSON.stringify(defaultSiteContent), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store, must-revalidate',
        'X-Content-Mode': 'draft'
      }
    })
  }

  // 2. Public Published Content: Standard visitor (no draft/preview query)
  if (db) {
    try {
      const stmt = db.prepare('SELECT published_content FROM site_content WHERE id = ?').bind('active')
      const row = await stmt.first()

      if (row && row.published_content) {
        return new Response(row.published_content, {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'X-Content-Mode': 'published'
          }
        })
      } else {
        await ensureTableAndSeed(db, JSON.stringify(defaultSiteContent, null, 2), targetEmail)
      }
    } catch {
      await ensureTableAndSeed(db, JSON.stringify(defaultSiteContent, null, 2), targetEmail)
    }
  }

  // Graceful fallback to default site content for public requests
  return new Response(JSON.stringify(defaultSiteContent), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'X-Content-Mode': 'fallback-seeded'
    }
  })
}

export async function onRequestPost(context) {
  const { request, env } = context
  const db = env?.DB
  const { targetEmail } = getEdgeAuthConfig(env)

  // Authenticate Admin
  const active = await isSessionActive(request, env)
  if (!active) {
    return new Response(JSON.stringify({ error: 'Unauthorized: Admin login required' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  let newDraft = {}
  try {
    newDraft = await request.json()
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON payload' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  if (!newDraft || typeof newDraft !== 'object' || Array.isArray(newDraft)) {
    return new Response(JSON.stringify({ error: 'Invalid content object' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  const now = Date.now()
  const contentStr = JSON.stringify(newDraft, null, 2)

  if (db) {
    try {
      await db.prepare(`
        INSERT INTO site_content (id, published_content, draft_content, updated_at, published_by)
        VALUES ('active', ?1, ?1, ?2, ?3)
        ON CONFLICT(id) DO UPDATE SET
          draft_content = ?1,
          updated_at = ?2
      `).bind(contentStr, now, targetEmail).run()

      return new Response(JSON.stringify({
        success: true,
        message: 'Draft saved successfully to Cloudflare D1',
        updated_at: now
      }), {
        headers: { 'Content-Type': 'application/json' }
      })
    } catch {
      return new Response(JSON.stringify({ error: 'Failed to save draft' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      })
    }
  }

  return new Response(JSON.stringify({ success: true, message: 'Saved (fallback mode)' }), {
    headers: { 'Content-Type': 'application/json' }
  })
}
