import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

export const ARTICLE_STATUSES = [
  'IDEA',
  'RESEARCH',
  'OUTLINE',
  'DRAFT',
  'FACT CHECK',
  'EDITORIAL REVIEW',
  'APPROVED',
  'PUBLISHED'
]

export const ARTICLE_CATEGORIES = [
  'Entrepreneurship & Startups',
  'Sales Strategy',
  'Partnerships',
  'Revenue Growth',
  'Business Operations',
  'Commercial Strategy',
  'Systems & Operations',
  'AI & Future of Work',
  'Product & Systems'
]

export const DEFAULT_AUTHOR = 'Vivek Dhoundiyal'
export const BASE_URL = 'https://vivek-dhoundiyal-portfolio.pages.dev'

function getCatalogPaths() {
  if (!path || !path.join) return { catalogDir: null, catalogPath: null, postsDir: null }
  const catalogDir = path.join(process.cwd(), 'data', 'articles')
  const catalogPath = path.join(catalogDir, 'catalog.json')
  const postsDir = path.join(process.cwd(), 'posts')
  return { catalogDir, catalogPath, postsDir }
}

export function slugify(text) {
  if (!text || typeof text !== 'string') return ''
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function calculateReadingTime(text = '') {
  if (!text) return '1 min read'
  const words = text.trim().split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.ceil(words / 220))
  return `${minutes} min read`
}

export function normalizeArticle(raw = {}) {
  const title = (raw.title || '').trim()
  const slug = raw.slug ? slugify(raw.slug) : slugify(title)
  const now = new Date().toISOString().split('T')[0]
  const id = raw.id || `art_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
  const status = ARTICLE_STATUSES.includes(raw.status) ? raw.status : 'IDEA'
  const content = raw.content || raw.body || ''

  return {
    id,
    title,
    slug,
    excerpt: (raw.excerpt || '').trim(),
    content: content.trim(),
    author: (raw.author || DEFAULT_AUTHOR).trim(),
    category: (raw.category || 'Entrepreneurship & Startups').trim(),
    tags: Array.isArray(raw.tags)
      ? raw.tags.map(t => String(t).trim()).filter(Boolean)
      : typeof raw.tags === 'string'
      ? raw.tags.split(',').map(t => t.trim()).filter(Boolean)
      : [],
    searchIntent: (raw.searchIntent || raw.primaryTopic || '').trim(),
    seoTitle: (raw.seoTitle || title || '').trim(),
    seoDescription: (raw.seoDescription || raw.excerpt || '').trim(),
    canonicalUrl: (raw.canonicalUrl || `${BASE_URL}/blog/${slug}/`).trim(),
    coverImage: (raw.coverImage || '').trim(),
    coverImageAlt: (raw.coverImageAlt || title || '').trim(),
    sources: (raw.sources || '').trim(),
    status,
    createdAt: raw.createdAt || raw.date || now,
    updatedAt: raw.updatedAt || raw.dateModified || now,
    publishedAt: raw.publishedAt || (status === 'PUBLISHED' ? (raw.date || now) : null),
    internalLinks: Array.isArray(raw.internalLinks)
      ? raw.internalLinks
      : typeof raw.internalLinks === 'string' && raw.internalLinks
      ? raw.internalLinks.split(',').map(l => ({ url: l.trim(), title: l.trim() }))
      : [],
    editorialReviewStatus: typeof raw.editorialReviewStatus === 'object' && raw.editorialReviewStatus !== null
      ? raw.editorialReviewStatus
      : {
          reviewedBy: raw.reviewedBy || '',
          notes: raw.reviewNotes || '',
          passedChecklist: status === 'APPROVED' || status === 'PUBLISHED'
        }
  }
}

/**
 * Validates an article against technical SEO, editorial, and schema requirements.
 */
export function validateArticleRecord(record, existingArticles = []) {
  const errors = []
  const warnings = []

  const article = normalizeArticle(record)

  // Critical errors (blocks saving or publishing)
  if (!article.title) {
    errors.push('Article title is required.')
  } else if (article.title.length < 5) {
    errors.push('Article title must be at least 5 characters.')
  }

  if (!article.slug) {
    errors.push('Article slug is required.')
  } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug)) {
    errors.push('Slug must only contain lowercase alphanumeric characters and single hyphens.')
  }

  // Duplicate slug check against other records
  const duplicateSlug = existingArticles.find(
    a => a.id !== article.id && a.slug.toLowerCase() === article.slug.toLowerCase()
  )
  if (duplicateSlug) {
    errors.push(`Duplicate slug: "${article.slug}" is already in use by article "${duplicateSlug.title}".`)
  }

  // Duplicate title warning
  const duplicateTitle = existingArticles.find(
    a => a.id !== article.id && a.title.toLowerCase() === article.title.toLowerCase()
  )
  if (duplicateTitle) {
    warnings.push(`Potential duplicate title: Matches "${duplicateTitle.title}".`)
  }

  // Near-duplicate topic warning
  if (article.searchIntent) {
    const nearDuplicateIntent = existingArticles.find(
      a => a.id !== article.id &&
        a.searchIntent &&
        a.searchIntent.toLowerCase() === article.searchIntent.toLowerCase()
    )
    if (nearDuplicateIntent) {
      warnings.push(`Search intent overlaps with existing article: "${nearDuplicateIntent.title}".`)
    }
  }

  // SEO validations
  if (!article.seoTitle) {
    warnings.push('SEO Title is missing; will default to Article Title.')
  } else if (article.seoTitle.length < 30 || article.seoTitle.length > 65) {
    warnings.push(`SEO Title is ${article.seoTitle.length} characters (recommended: 30–60 characters).`)
  }

  if (!article.seoDescription) {
    warnings.push('Meta description is missing; search engines may pick arbitrary snippets.')
  } else if (article.seoDescription.length < 70 || article.seoDescription.length > 160) {
    warnings.push(`Meta description is ${article.seoDescription.length} characters (recommended: 120–160 characters).`)
  }

  // Content validations
  if (!article.content) {
    warnings.push('Article body content is empty.')
  } else {
    const wordCount = article.content.split(/\s+/).filter(Boolean).length
    if (wordCount < 300) {
      warnings.push(`Article body is short (${wordCount} words). Thin content may face indexing challenges.`)
    }

    // Check for unfinished placeholders
    const placeholders = ['[insert link]', 'lorem ipsum', 'tbd', 'todo', '[citation needed]', 'xxx']
    const lowerContent = article.content.toLowerCase()
    const foundPlaceholders = placeholders.filter(p => lowerContent.includes(p))
    if (foundPlaceholders.length > 0) {
      warnings.push(`Unfinished placeholders detected: ${foundPlaceholders.join(', ')}`)
    }
  }

  // Factual claim source check
  if (!article.sources && (article.category.includes('Operations') || article.category.includes('Sales') || article.category.includes('Strategy'))) {
    warnings.push('No sources or research notes provided for commercial/factual claims.')
  }

  // Cover image checks for published items
  if (article.status === 'PUBLISHED') {
    if (!article.coverImage) {
      warnings.push('Published article is missing a featured cover image.')
    }
    if (!article.coverImageAlt) {
      warnings.push('Published article is missing cover image alt text (required for accessibility & image SEO).')
    }
    if (!article.publishedAt) {
      warnings.push('Published article does not have an explicit published date.')
    }
    if (!article.editorialReviewStatus?.passedChecklist) {
      warnings.push('Article marked PUBLISHED without completing the pre-approval checklist.')
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    normalized: article
  }
}

/**
 * Returns all catalog articles. If catalog file does not exist,
 * bootstraps from existing posts/*.mdx files.
 */
export function getCatalogArticles() {
  if (typeof window !== 'undefined' || !fs || !fs.existsSync) return []
  const { catalogDir, catalogPath, postsDir } = getCatalogPaths()

  if (fs.existsSync(catalogPath)) {
    try {
      const data = fs.readFileSync(catalogPath, 'utf8')
      const parsed = JSON.parse(data)
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeArticle)
      }
    } catch (e) {
      console.error('Error reading articles catalog.json:', e)
    }
  }

  // Bootstrap from posts/*.mdx
  const bootstrapArticles = []
  if (fs.existsSync(postsDir)) {
    const files = fs.readdirSync(postsDir).filter(f => f.endsWith('.mdx') || f.endsWith('.md'))
    for (const filename of files) {
      const slug = filename.replace(/\.mdx?$|\.md$/i, '')
      const fullPath = path.join(postsDir, filename)
      const raw = fs.readFileSync(fullPath, 'utf8')
      const { data, content } = matter(raw)
      const article = normalizeArticle({
        id: `art_${slug.replace(/-/g, '_')}`,
        slug,
        title: data.title || slug,
        excerpt: data.excerpt || '',
        content,
        author: data.author || DEFAULT_AUTHOR,
        category: data.category || 'Entrepreneurship & Startups',
        tags: data.tags || [],
        searchIntent: data.searchIntent || data.category || '',
        seoTitle: data.seoTitle || data.title || slug,
        seoDescription: data.seoDescription || data.excerpt || '',
        canonicalUrl: data.canonicalUrl || `${BASE_URL}/blog/${slug}/`,
        coverImage: data.coverImage || '',
        coverImageAlt: data.coverImageAlt || data.title || slug,
        sources: data.sources || '',
        status: data.status || 'PUBLISHED',
        createdAt: data.date || '2026-01-01',
        updatedAt: data.dateModified || data.date || '2026-01-01',
        publishedAt: data.date || '2026-01-01',
        internalLinks: data.internalLinks || [],
        editorialReviewStatus: {
          reviewedBy: 'Vivek Dhoundiyal',
          notes: 'Bootstrapped from repository posts',
          passedChecklist: true
        }
      })
      bootstrapArticles.push(article)
    }

    // Save bootstrapped catalog
    try {
      if (!fs.existsSync(catalogDir)) {
        fs.mkdirSync(catalogDir, { recursive: true })
      }
      fs.writeFileSync(catalogPath, JSON.stringify(bootstrapArticles, null, 2), 'utf8')
    } catch (e) {
      console.error('Failed to save bootstrapped catalog:', e)
    }
  }

  return bootstrapArticles
}

/**
 * Saves articles list to data/articles/catalog.json safely.
 */
export function saveCatalogArticles(articles) {
  if (typeof window !== 'undefined' || !fs || !fs.existsSync) return articles
  const { catalogDir, catalogPath } = getCatalogPaths()
  if (!fs.existsSync(catalogDir)) {
    fs.mkdirSync(catalogDir, { recursive: true })
  }
  const normalized = articles.map(normalizeArticle)
  fs.writeFileSync(catalogPath, JSON.stringify(normalized, null, 2), 'utf8')
  return normalized
}

/**
 * Converts an article record to MDX string with frontmatter.
 */
export function articleToMdx(article) {
  const norm = normalizeArticle(article)
  const frontmatter = {
    title: norm.title,
    seoTitle: norm.seoTitle || norm.title,
    seoDescription: norm.seoDescription || norm.excerpt,
    date: norm.publishedAt || norm.createdAt,
    dateModified: norm.updatedAt,
    category: norm.category,
    readingTime: calculateReadingTime(norm.content),
    excerpt: norm.excerpt,
    coverImage: norm.coverImage,
    coverImageAlt: norm.coverImageAlt,
    author: norm.author,
    tags: norm.tags,
    status: norm.status,
    searchIntent: norm.searchIntent,
    canonicalUrl: norm.canonicalUrl,
    sources: norm.sources,
    featured: norm.status === 'PUBLISHED' && norm.slug === 'validate-business-idea'
  }

  return matter.stringify(norm.content || '', frontmatter)
}

/**
 * Filter, sort, and paginate articles in-memory
 */
export function queryArticles(articles = [], options = {}) {
  const {
    query = '',
    category = 'All',
    status = 'All',
    tag = '',
    sortBy = 'date',
    sortOrder = 'desc',
    page = 1,
    pageSize = 25
  } = options

  let results = [...articles]

  // Filter by category
  if (category && category !== 'All') {
    results = results.filter(a => a.category?.toLowerCase() === category.toLowerCase())
  }

  // Filter by status
  if (status && status !== 'All') {
    results = results.filter(a => a.status?.toUpperCase() === status.toUpperCase())
  }

  // Filter by tag
  if (tag) {
    results = results.filter(a => a.tags?.some(t => t.toLowerCase() === tag.toLowerCase()))
  }

  // Search query (title, excerpt, content, slug, tags)
  if (query.trim()) {
    const q = query.toLowerCase().trim()
    results = results.filter(a =>
      a.title.toLowerCase().includes(q) ||
      a.slug.toLowerCase().includes(q) ||
      a.excerpt?.toLowerCase().includes(q) ||
      a.category?.toLowerCase().includes(q) ||
      a.tags?.some(t => t.toLowerCase().includes(q))
    )
  }

  // Sort
  results.sort((a, b) => {
    let comp = 0
    if (sortBy === 'title') {
      comp = a.title.localeCompare(b.title)
    } else if (sortBy === 'status') {
      comp = (a.status || '').localeCompare(b.status || '')
    } else {
      // Date default
      const dateA = a.publishedAt || a.updatedAt || a.createdAt || ''
      const dateB = b.publishedAt || b.updatedAt || b.createdAt || ''
      comp = dateA.localeCompare(dateB)
    }
    return sortOrder === 'asc' ? comp : -comp
  })

  const total = results.length
  const totalPages = Math.ceil(total / pageSize) || 1
  const currentPage = Math.max(1, Math.min(page, totalPages))
  const offset = (currentPage - 1) * pageSize
  const items = results.slice(offset, offset + pageSize)

  return {
    items,
    pagination: {
      total,
      totalPages,
      currentPage,
      pageSize,
      hasPrev: currentPage > 1,
      hasNext: currentPage < totalPages
    }
  }
}
