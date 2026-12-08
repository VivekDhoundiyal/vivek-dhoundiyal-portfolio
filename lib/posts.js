import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { getCatalogArticles, normalizeArticle, calculateReadingTime } from './articles.js'

const postsDir = path.join(process.cwd(), 'posts')

/**
 * Returns all PUBLISHED posts for public listings, RSS, and sitemaps.
 * Excludes drafts, ideas, outlines, and review-pending articles.
 */
export function getAllPosts() {
  const catalog = getCatalogArticles()
  if (catalog && catalog.length > 0) {
    const published = catalog
      .filter(a => a.status === 'PUBLISHED')
      .map(a => ({
        slug: a.slug,
        title: a.title,
        seoTitle: a.seoTitle || a.title,
        seoDescription: a.seoDescription || a.excerpt,
        date: a.publishedAt || a.createdAt,
        dateModified: a.updatedAt || a.publishedAt || a.createdAt,
        category: a.category || 'Entrepreneurship & Startups',
        readingTime: calculateReadingTime(a.content),
        excerpt: a.excerpt,
        coverImage: a.coverImage || null,
        coverImageAlt: a.coverImageAlt || a.title,
        featured: Boolean(a.slug === 'validate-business-idea'),
        tags: a.tags || [],
        author: a.author || 'Vivek Dhoundiyal',
        searchIntent: a.searchIntent || '',
        canonicalUrl: a.canonicalUrl
      }))
      .sort((a, b) => {
        if (a.featured && !b.featured) return -1
        if (!a.featured && b.featured) return 1
        return (b.date || '').localeCompare(a.date || '')
      })

    return published
  }

  // Fallback if catalog unavailable
  if (!fs.existsSync(postsDir)) {
    return []
  }
  const files = fs.readdirSync(postsDir).filter(f => f.endsWith('.mdx') || f.endsWith('.md'))
  return files
    .map(filename => {
      const slug = filename.replace(/\.mdx?$|\.md$/i, '')
      const filePath = path.join(postsDir, filename)
      const source = fs.readFileSync(filePath, 'utf8')
      const { data } = matter(source)
      return {
        slug,
        status: data.status || 'PUBLISHED',
        noindex: Boolean(data.noindex),
        title: data.title || slug,
        seoTitle: data.seoTitle || data.title || slug,
        seoDescription: data.seoDescription || data.excerpt || null,
        date: data.date || null,
        dateModified: data.dateModified || data.date || null,
        category: data.category || 'Product & Systems',
        readingTime: data.readingTime || '5 min read',
        excerpt: data.excerpt || null,
        coverImage: data.coverImage || null,
        coverImageAlt: data.coverImageAlt || data.title || slug,
        featured: Boolean(data.featured),
        tags: data.tags || [],
        author: data.author || 'Vivek Dhoundiyal'
      }
    })
    .filter(p => p.status === 'PUBLISHED' && !p.noindex)
    .sort((a, b) => {
      if (a.featured && !b.featured) return -1
      if (!a.featured && b.featured) return 1
      return (b.date || '').localeCompare(a.date || '')
    })
}

/**
 * Returns post meta and markdown content for a given slug.
 * Checks filesystem posts/ first (only PUBLISHED, non-noindex), then catalog.json.
 */
export function getPostSource(slug) {
  if (!slug) return null
  const filePath = path.join(postsDir, `${slug}.mdx`)
  const mdPath = path.join(postsDir, `${slug}.md`)
  let targetPath = null
  if (fs.existsSync(filePath)) targetPath = filePath
  else if (fs.existsSync(mdPath)) targetPath = mdPath

  if (targetPath) {
    const source = fs.readFileSync(targetPath, 'utf8')
    const { data, content } = matter(source)
    if (data.status && data.status !== 'PUBLISHED') {
      return null
    }
    if (data.noindex) {
      return null
    }
    return {
      meta: {
        ...data,
        slug,
        title: data.title || slug,
        seoTitle: data.seoTitle || data.title || slug,
        seoDescription: data.seoDescription || data.excerpt || null,
        category: data.category || 'Product & Systems',
        readingTime: data.readingTime || calculateReadingTime(content),
        author: data.author || 'Vivek Dhoundiyal',
        coverImage: data.coverImage || null,
        coverImageAlt: data.coverImageAlt || data.title || slug,
        date: data.date || '2026-01-01',
        dateModified: data.dateModified || data.date || '2026-01-01',
        canonicalUrl: data.canonicalUrl || `https://vivekdhoundiyal.online/blog/${slug}/`,
        tags: data.tags || []
      },
      content
    }
  }

  // Check catalog
  const catalog = getCatalogArticles()
  const article = catalog.find(a => a.slug === slug && a.status === 'PUBLISHED')
  if (article) {
    return {
      meta: {
        slug: article.slug,
        title: article.title,
        seoTitle: article.seoTitle || article.title,
        seoDescription: article.seoDescription || article.excerpt,
        category: article.category,
        readingTime: calculateReadingTime(article.content),
        author: article.author,
        coverImage: article.coverImage || null,
        coverImageAlt: article.coverImageAlt || article.title,
        date: article.publishedAt || article.createdAt,
        dateModified: article.updatedAt || article.publishedAt || article.createdAt,
        canonicalUrl: article.canonicalUrl,
        tags: article.tags,
        searchIntent: article.searchIntent,
        sources: article.sources,
        featured: article.slug === 'validate-business-idea'
      },
      content: article.content
    }
  }

  return null
}
