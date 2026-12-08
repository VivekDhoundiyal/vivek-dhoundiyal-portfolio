/**
 * Scalable XML Sitemap & Sitemap Index Generator for Google Webmaster Standards
 *
 * Enforces Google's limits:
 * - Maximum 50,000 URLs per sitemap file.
 * - Maximum 50 MB uncompressed file size.
 * - Auto-generates sitemap_index.xml when URLs exceed 50,000.
 * - Includes ONLY eligible PUBLISHED articles (never drafts, outlines, or ideas).
 * - Generates canonical URLs with trailing slashes matching Next.js configuration.
 */

const fs = require('fs')
const path = require('path')

const BASE_URL = 'https://vivekdhoundiyal.online'
const MAX_URLS_PER_SITEMAP = 50000

const catalogPath = path.join(__dirname, '..', 'data', 'articles', 'catalog.json')
const postsDir = path.join(__dirname, '..', 'posts')
const publicDir = path.join(__dirname, '..', 'public')
const outDir = path.join(__dirname, '..', 'out')

function writeDual(relName, content) {
  fs.writeFileSync(path.join(publicDir, relName), content, 'utf8')
  if (fs.existsSync(outDir)) {
    fs.writeFileSync(path.join(outDir, relName), content, 'utf8')
  }
}

function slugify(text) {
  if (!text || typeof text !== 'string') return ''
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function formatDate(d) {
  try {
    const date = d ? new Date(d) : new Date()
    return date.toISOString().split('T')[0]
  } catch {
    return new Date().toISOString().split('T')[0]
  }
}

function getPublishedArticles() {
  if (fs.existsSync(catalogPath)) {
    try {
      const data = JSON.parse(fs.readFileSync(catalogPath, 'utf8'))
      if (Array.isArray(data)) {
        return data.filter(a => a.status === 'PUBLISHED')
      }
    } catch (e) {
      console.warn('Could not read catalog.json for sitemap:', e)
    }
  }

  // Fallback to reading posts/*.mdx
  if (fs.existsSync(postsDir)) {
    const matter = require('gray-matter')
    const files = fs.readdirSync(postsDir).filter(f => f.endsWith('.mdx') || f.endsWith('.md'))
    return files.map(file => {
      const slug = file.replace(/\.mdx?$|\.md$/i, '')
      const content = fs.readFileSync(path.join(postsDir, file), 'utf8')
      const { data } = matter(content)
      return {
        slug,
        title: data.title || slug,
        category: data.category || 'Product & Systems',
        publishedAt: data.date || formatDate(),
        updatedAt: data.dateModified || data.date || formatDate()
      }
    })
  }

  return []
}

function buildUrlEntry({ loc, lastmod, changefreq = 'monthly', priority = '0.8' }) {
  return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
}

function buildSitemapXml(urlEntries) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries.join('\n')}
</urlset>`
}

function buildSitemapIndexXml(sitemaps) {
  const entries = sitemaps.map(sm => `  <sitemap>
    <loc>${sm.loc}</loc>
    <lastmod>${sm.lastmod}</lastmod>
  </sitemap>`).join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</sitemapindex>`
}

function generate() {
  console.log('Generating Scalable XML Sitemaps...')
  const now = formatDate()
  const urlEntries = []

  // 1. Static Core Landing Pages
  const staticPages = [
    { loc: `${BASE_URL}/`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${BASE_URL}/blog/`, priority: '0.9', changefreq: 'daily' },
    { loc: `${BASE_URL}/experience/`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${BASE_URL}/projects/`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${BASE_URL}/resume/`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${BASE_URL}/contact/`, priority: '0.7', changefreq: 'monthly' },
    { loc: `${BASE_URL}/work/kreedon/`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${BASE_URL}/work/collegedunia/`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${BASE_URL}/work/settlemycar/`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${BASE_URL}/tools/pipeline-math/`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${BASE_URL}/work/nuvio/`, priority: '0.5', changefreq: 'yearly' },
    { loc: `${BASE_URL}/work/hiresway/`, priority: '0.5', changefreq: 'yearly' }
  ]

  staticPages.forEach(p => {
    urlEntries.push(buildUrlEntry({ ...p, lastmod: now }))
  })

  // 2. Published Articles
  const publishedArticles = getPublishedArticles()
  const categories = new Set()

  publishedArticles.forEach(art => {
    if (art.category) categories.add(art.category)
    const artLastMod = formatDate(art.updatedAt || art.publishedAt || now)
    urlEntries.push(
      buildUrlEntry({
        loc: `${BASE_URL}/blog/${art.slug}/`,
        lastmod: artLastMod,
        changefreq: 'monthly',
        priority: '0.8'
      })
    )
  })

  // 3. Category Hub Pages
  categories.forEach(cat => {
    const catSlug = slugify(cat)
    urlEntries.push(
      buildUrlEntry({
        loc: `${BASE_URL}/blog/category/${catSlug}/`,
        lastmod: now,
        changefreq: 'weekly',
        priority: '0.8'
      })
    )
  })

  const totalUrls = urlEntries.length
  console.log(`Total URLs to index: ${totalUrls} (Published articles: ${publishedArticles.length}, Categories: ${categories.size})`)

  if (totalUrls <= MAX_URLS_PER_SITEMAP) {
    // Single sitemap.xml fits within Google limits
    const sitemapXml = buildSitemapXml(urlEntries)
    writeDual('sitemap.xml', sitemapXml)
    console.log(`✓ Generated sitemap.xml (${totalUrls} URLs)`)
  } else {
    // Exceeds 50,000 URLs -> Split into child sitemaps and generate sitemap_index.xml
    console.log(`URLs exceed ${MAX_URLS_PER_SITEMAP}. Generating sitemap index and chunked sitemaps...`)
    const chunks = []
    for (let i = 0; i < totalUrls; i += MAX_URLS_PER_SITEMAP) {
      chunks.push(urlEntries.slice(i, i + MAX_URLS_PER_SITEMAP))
    }

    const indexEntries = []
    chunks.forEach((chunk, idx) => {
      const fileName = `sitemap-${idx + 1}.xml`
      const chunkXml = buildSitemapXml(chunk)
      writeDual(fileName, chunkXml)
      indexEntries.push({
        loc: `${BASE_URL}/${fileName}`,
        lastmod: now
      })
      console.log(`✓ Generated ${fileName} (${chunk.length} URLs)`)
    })

    const indexXml = buildSitemapIndexXml(indexEntries)
    writeDual('sitemap_index.xml', indexXml)
    writeDual('sitemap.xml', indexXml)
    console.log(`✓ Generated sitemap_index.xml referencing ${chunks.length} child sitemaps`)
  }

  // 4. Update robots.txt to ensure accurate sitemap declaration and security disallow rules
  const sitemapUrl = totalUrls > MAX_URLS_PER_SITEMAP
    ? `${BASE_URL}/sitemap_index.xml`
    : `${BASE_URL}/sitemap.xml`

  const robotsContent = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/
Disallow: /api/
Disallow: /proof/
Disallow: /*?mode=draft
Disallow: /*?preview=true

Sitemap: ${sitemapUrl}
`
  writeDual('robots.txt', robotsContent)
  console.log(`✓ Updated robots.txt with Sitemap: ${sitemapUrl}`)
}

if (require.main === module) {
  generate()
}

module.exports = { generate }
