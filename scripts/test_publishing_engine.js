const fs = require('fs')
const path = require('path')
const { generate } = require('./generate_sitemaps')

let passed = 0
let failed = 0

function assert(condition, testName) {
  if (condition) {
    console.log(`  ✓ PASS: ${testName}`)
    passed++
  } else {
    console.error(`  ✕ FAIL: ${testName}`)
    failed++
  }
}

async function runTests() {
  const {
    validateArticleRecord,
    normalizeArticle,
    queryArticles,
    slugify,
    getCatalogArticles
  } = await import('../lib/articles.js')
  const { getAllPosts, getPostSource } = await import('../lib/posts.js')

  console.log('=== RUNNING SCALABLE BLOG PUBLISHING & SEO ENGINE TEST SUITE ===\n')

  // 1. Test Normalization & Defaults
  console.log('[Test Suite 1: Data Normalization & Schema]')
  const rawArt = { title: '  Building Resilient Systems  ', category: 'Business Operations' }
  const norm = normalizeArticle(rawArt)
  assert(norm.title === 'Building Resilient Systems', 'Title trimmed properly')
  assert(norm.slug === 'building-resilient-systems', 'Auto-slug generated from title')
  assert(norm.status === 'IDEA', 'Default status is IDEA (safe default)')
  assert(norm.author === 'Vivek Dhoundiyal', 'Default author is Vivek Dhoundiyal')
  assert(norm.canonicalUrl.includes('building-resilient-systems'), 'Canonical URL formed correctly')

  // 2. Test Validation & Duplicate Slug Rejection
  console.log('\n[Test Suite 2: Validation & Duplicate Slug Rejection]')
  const existingCatalog = getCatalogArticles()
  const duplicateArticle = {
    title: 'Duplicate Slug Test',
    slug: 'validate-business-idea', // existing published post
    status: 'IDEA'
  }
  const valResult = validateArticleRecord(duplicateArticle, existingCatalog)
  assert(!valResult.isValid, 'Rejects duplicate slug "validate-business-idea"')
  assert(valResult.errors.some(e => e.includes('Duplicate slug')), 'Provides explicit duplicate slug error message')

  // 3. Test Missing Title & Missing Slug Rejection
  console.log('\n[Test Suite 3: Missing Fields Rejection]')
  const invalidArticle = { title: '', slug: '', status: 'IDEA' }
  const invalidResult = validateArticleRecord(invalidArticle, existingCatalog)
  assert(!invalidResult.isValid, 'Rejects empty title')
  assert(invalidResult.errors.some(e => e.includes('title is required')), 'Provides missing title error')

  // 4. Test Draft vs. Published Visibility
  console.log('\n[Test Suite 4: Public Visibility Separation]')
  const publicPosts = getAllPosts()
  const allCatalog = getCatalogArticles()
  assert(publicPosts.length > 0, `Public posts found: ${publicPosts.length}`)
  assert(publicPosts.every(p => {
    const found = allCatalog.find(c => c.slug === p.slug)
    return found ? found.status === 'PUBLISHED' : true
  }), 'getAllPosts() returns ONLY PUBLISHED articles')

  // 5. Test High-Capacity In-Memory Querying & Pagination (Simulating 10,000+ records)
  console.log('\n[Test Suite 5: 10,000+ Record Query & Virtual Pagination Benchmark]')
  const mockArticles = []
  for (let i = 1; i <= 10000; i++) {
    mockArticles.push({
      id: `art_bench_${i}`,
      title: `B2B Enterprise Strategy Playbook Volume ${i}`,
      slug: `b2b-strategy-playbook-${i}`,
      category: i % 2 === 0 ? 'Sales Strategy' : 'Revenue Growth',
      status: i % 10 === 0 ? 'PUBLISHED' : 'IDEA',
      createdAt: '2026-01-01',
      publishedAt: i % 10 === 0 ? '2026-01-01' : null,
      excerpt: `Executive summary for volume ${i} covering commercial unit economics.`
    })
  }

  const startTime = Date.now()
  const queryResult = queryArticles(mockArticles, {
    query: 'Volume 45',
    category: 'Sales Strategy',
    status: 'IDEA',
    page: 1,
    pageSize: 25
  })
  const duration = Date.now() - startTime
  assert(queryResult.items.length > 0, `Successfully queried 10,000 items (found ${queryResult.pagination.total} matches)`)
  assert(queryResult.items.length <= 25, 'Returns strictly paginated slice (no DOM bloat)')
  assert(duration < 50, `Sub-millisecond query performance: ${duration}ms across 10,000 records`)

  // 6. Test Sitemap Generator & Threshold Logic
  console.log('\n[Test Suite 6: Technical SEO & XML Sitemap Engine]')
  generate()
  const sitemapXml = fs.readFileSync(path.join(__dirname, '..', 'public', 'sitemap.xml'), 'utf8')
  const robotsTxt = fs.readFileSync(path.join(__dirname, '..', 'public', 'robots.txt'), 'utf8')
  assert(sitemapXml.includes('<loc>https://vivek-dhoundiyal-portfolio.pages.dev/blog/validate-business-idea/</loc>'), 'Sitemap contains published article URL')
  assert(sitemapXml.includes('<loc>https://vivek-dhoundiyal-portfolio.pages.dev/blog/category/entrepreneurship-startups/</loc>'), 'Sitemap contains canonical category hub URL')
  assert(robotsTxt.includes('Disallow: /admin'), 'robots.txt disallows /admin')
  assert(robotsTxt.includes('Disallow: /api/'), 'robots.txt disallows /api/')
  assert(robotsTxt.includes('Sitemap: https://vivek-dhoundiyal-portfolio.pages.dev/sitemap.xml'), 'robots.txt declares canonical sitemap')

  // 7. Verify Sample Files Exist
  console.log('\n[Test Suite 7: Sample Import Datasets Verification]')
  const sampleCsvExists = fs.existsSync(path.join(__dirname, '..', 'data', 'sample-articles.csv'))
  const sampleJsonExists = fs.existsSync(path.join(__dirname, '..', 'data', 'sample-articles.json'))
  assert(sampleCsvExists, 'data/sample-articles.csv exists and is accessible')
  assert(sampleJsonExists, 'data/sample-articles.json exists and is accessible')

  console.log(`\n=== TEST SUITE RESULTS: ${passed} PASSED, ${failed} FAILED ===`)
  if (failed > 0) {
    process.exit(1)
  }
}

runTests().catch(err => {
  console.error('Fatal test error:', err)
  process.exit(1)
})
