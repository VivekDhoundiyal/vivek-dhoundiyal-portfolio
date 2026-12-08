import {
  getCatalogArticles,
  saveCatalogArticles,
  queryArticles,
  validateArticleRecord,
  normalizeArticle,
  articleToMdx
} from '../../lib/articles'
import { authenticateRequest, verifyCsrfToken } from '../../lib/auth'
import fs from 'fs'
import path from 'path'

export default async function handler(req, res) {
  // GET: Query or retrieve articles (require auth for unpublished/drafts)
  if (req.method === 'GET') {
    const {
      query = '',
      category = 'All',
      status = 'All',
      tag = '',
      sortBy = 'date',
      sortOrder = 'desc',
      page = '1',
      pageSize = '25',
      all = 'false'
    } = req.query

    const auth = authenticateRequest(req)
    const articles = getCatalogArticles()

    // Non-authenticated callers may only read PUBLISHED articles
    const effectiveArticles = auth.authenticated
      ? articles
      : articles.filter(a => a.status === 'PUBLISHED')

    if (all === 'true') {
      if (!auth.authenticated) {
        return res.status(401).json({ error: 'Unauthorized: Administrator authentication required.' })
      }
      return res.status(200).json({ articles: effectiveArticles, total: effectiveArticles.length })
    }

    const effectiveStatus = auth.authenticated ? status : 'PUBLISHED'

    const result = queryArticles(effectiveArticles, {
      query,
      category,
      status: effectiveStatus,
      tag,
      sortBy,
      sortOrder,
      page: parseInt(page, 10) || 1,
      pageSize: parseInt(pageSize, 10) || 25
    })

    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
    return res.status(200).json(result)
  }

  // Mutating endpoints require admin authentication
  const auth = authenticateRequest(req)
  if (!auth.authenticated) {
    return res.status(401).json({
      error: auth.error || 'Unauthorized: Administrator authentication required.'
    })
  }

  if (auth.method === 'session_cookie') {
    const csrfToken = req.headers['x-csrf-token']
    if (!csrfToken || !verifyCsrfToken(csrfToken, auth.sessionToken)) {
      return res.status(403).json({ error: 'Forbidden: Invalid or missing CSRF token' })
    }
  }

  // POST: Create or Update an article, or Bulk Save
  if (req.method === 'POST') {
    const { action, article, articles, syncToMdx } = req.body || {}

    // Bulk save / import action
    if (action === 'bulk_save' && Array.isArray(articles)) {
      const existing = getCatalogArticles()
      const existingMap = new Map(existing.map(a => [a.id, a]))
      const errors = []

      articles.forEach((item, idx) => {
        const val = validateArticleRecord(item, existing)
        if (!val.isValid) {
          errors.push({ row: idx + 1, title: item.title, errors: val.errors })
        } else {
          existingMap.set(val.normalized.id, val.normalized)
        }
      })

      const updatedList = Array.from(existingMap.values())
      saveCatalogArticles(updatedList)

      return res.status(200).json({
        success: true,
        savedCount: articles.length - errors.length,
        errors,
        total: updatedList.length
      })
    }

    // Single article save / update
    if (article) {
      const currentList = getCatalogArticles()
      const validation = validateArticleRecord(article, currentList)

      if (!validation.isValid) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          errors: validation.errors,
          warnings: validation.warnings
        })
      }

      const normalized = validation.normalized
      const existingIdx = currentList.findIndex(a => a.id === normalized.id || a.slug === normalized.slug)

      if (existingIdx >= 0) {
        currentList[existingIdx] = normalized
      } else {
        currentList.unshift(normalized)
      }

      saveCatalogArticles(currentList)

      // Optionally write to posts/*.mdx if PUBLISHED
      if (syncToMdx && normalized.status === 'PUBLISHED') {
        try {
          const postsDir = path.join(process.cwd(), 'posts')
          const mdxContent = articleToMdx(normalized)
          fs.writeFileSync(path.join(postsDir, `${normalized.slug}.mdx`), mdxContent, 'utf8')
        } catch (e) {
          console.error('Failed writing MDX file:', e)
        }
      }

      return res.status(200).json({
        success: true,
        article: normalized,
        warnings: validation.warnings
      })
    }

    return res.status(400).json({ error: 'Missing article data or action' })
  }

  // DELETE: Remove an article by ID or slug
  if (req.method === 'DELETE') {
    const { id, slug } = req.query
    if (!id && !slug) {
      return res.status(400).json({ error: 'Article id or slug required' })
    }

    let currentList = getCatalogArticles()
    const target = currentList.find(a => (id && a.id === id) || (slug && a.slug === slug))

    if (!target) {
      return res.status(404).json({ error: 'Article not found' })
    }

    currentList = currentList.filter(a => a.id !== target.id)
    saveCatalogArticles(currentList)

    return res.status(200).json({ success: true, deleted: target })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
