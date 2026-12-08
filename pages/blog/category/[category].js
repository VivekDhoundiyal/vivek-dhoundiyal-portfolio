import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { getSiteContent } from '../../../lib/content'
import { getAllPosts } from '../../../lib/posts'
import { ARTICLE_CATEGORIES, slugify } from '../../../lib/articles'
import { ArrowRight, ArrowUpRight } from '../../../components/Icons'

const CATEGORY_DESCRIPTIONS = {
  'entrepreneurship-startups': 'Actionable 0→1 validation frameworks, MVP roadmaps, customer discovery methodologies, and startup execution principles.',
  'sales-strategy': 'Field-tested enterprise B2B sales pipelines, outbound prospecting mechanics, deal qualification, and predictable commercial execution.',
  'partnerships': 'Strategic alliance architectures, distribution channel economics, co-selling agreements, and non-linear B2B partnership playbooks.',
  'revenue-growth': 'Revenue operations alignment, margin expansion strategies, pricing discipline, and sustainable commercial growth models.',
  'business-operations': 'Operational rigor, standard operating procedures, organizational design, and scaling workflows from chaos to predictable rhythm.',
  'commercial-strategy': 'Market positioning, product-market fit verification, customer lifetime value optimization, and executive decision-making blueprints.',
  'systems-operations': 'Scalable systems architecture, institutional memory design, and operational automation that outlives individual builders.',
  'ai-future-of-work': 'Human-in-the-loop AI interfaces, augmented intelligence workflows, and practical agentic system implementations.',
  'product-systems': 'Full-stack software execution, technical debt management, and operating architectures for modern digital products.'
}

export default function CategoryPage({ categoryName, categorySlug, posts = [], allCategories = [] }) {
  const description =
    CATEGORY_DESCRIPTIONS[categorySlug] ||
    `Field-tested operational playbooks, frameworks, and strategic essays covering ${categoryName}.`

  return (
    <div className="py-12 sm:py-20 bg-[#FAFAF8] text-[#111318] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumbs" className="flex items-center gap-2 text-xs font-mono text-[#555B66]">
          <Link href="/" className="hover:text-[#2563EB] transition-colors">Home</Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-[#2563EB] transition-colors">Blog</Link>
          <span>/</span>
          <span className="text-[#111318] font-semibold">{categoryName}</span>
        </nav>

        {/* Category Header */}
        <header className="space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-blue-200/80 bg-blue-50/70 text-xs font-semibold text-[#2563EB]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
            <span className="uppercase tracking-wider">Topic Hub · {posts.length} {posts.length === 1 ? 'Article' : 'Articles'}</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111318] leading-[1.08]">
            {categoryName}
          </h1>

          <p className="text-base sm:text-lg text-[#555B66] leading-relaxed font-normal">
            {description}
          </p>
        </header>

        {/* Other Categories Hub Navigation for Crawl Equity */}
        <div className="pt-2 pb-6 border-b border-[#E5E7EB]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#737984] mb-3 font-semibold">
            Explore Related Topic Hubs
          </div>
          <div className="flex flex-wrap gap-2">
            {allCategories.map(cat => (
              <Link
                key={cat.slug}
                href={`/blog/category/${cat.slug}/`}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  cat.slug === categorySlug
                    ? 'bg-[#111318] text-white shadow-xs'
                    : 'bg-white text-[#555B66] hover:text-[#111318] hover:bg-slate-50 border border-[#E5E7EB]'
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>

        {/* Articles List */}
        <section aria-label={`${categoryName} articles`} className="space-y-6">
          {posts.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-white border border-[#E5E7EB] space-y-4">
              <p className="text-base text-[#555B66]">
                Articles in this category are currently undergoing editorial review and research.
              </p>
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111318] text-white text-xs font-semibold hover:bg-[#2563EB] transition-colors"
              >
                <span>Browse All Publications</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map(post => (
                <article
                  key={post.slug}
                  className="rounded-3xl bg-white border border-[#E5E7EB] hover:border-[#2563EB]/40 hover-card-elevate shadow-xs transition-all duration-300 flex flex-col overflow-hidden group"
                >
                  {post.coverImage && (
                    <div className="relative aspect-[16/9] w-full bg-slate-100 overflow-hidden border-b border-[#E5E7EB]">
                      <Image
                        src={post.coverImage}
                        alt={post.coverImageAlt || post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2 text-xs font-mono text-[#737984]">
                        <time dateTime={post.date}>{post.date}</time>
                        <span>·</span>
                        <span>{post.readingTime}</span>
                      </div>

                      <h2 className="text-xl font-bold tracking-tight text-[#111318] group-hover:text-[#2563EB] transition-colors leading-snug">
                        <Link href={`/blog/${post.slug}/`} className="focus:outline-none">
                          {post.title}
                        </Link>
                      </h2>

                      {post.excerpt && (
                        <p className="text-xs sm:text-sm text-[#555B66] leading-relaxed line-clamp-3">
                          {post.excerpt}
                        </p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <Link
                        href={`/blog/${post.slug}/`}
                        className="font-semibold text-[#2563EB] inline-flex items-center gap-1 group-hover:underline"
                      >
                        <span>Read Playbook</span>
                        <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Back Link */}
        <div className="pt-6 border-t border-[#E5E7EB]">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#555B66] hover:text-[#111318] transition-colors"
          >
            <span>← Back to Complete Blog &amp; Commercial Insights</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

export async function getStaticPaths() {
  const posts = getAllPosts()
  const categorySet = new Set(ARTICLE_CATEGORIES)
  posts.forEach(p => {
    if (p.category) categorySet.add(p.category)
  })

  const paths = Array.from(categorySet).map(cat => ({
    params: { category: slugify(cat) }
  }))

  return {
    paths,
    fallback: false
  }
}

export async function getStaticProps({ params }) {
  const fullSiteData = getSiteContent()
  const siteData = {
    profile: fullSiteData?.profile || {},
    modalContact: fullSiteData?.modalContact || {}
  }
  const posts = getAllPosts()

  const categorySet = new Set(ARTICLE_CATEGORIES)
  posts.forEach(p => {
    if (p.category) categorySet.add(p.category)
  })

  // Find category matching current slug
  const allCategories = Array.from(categorySet).map(name => ({
    name,
    slug: slugify(name)
  }))

  const matched = allCategories.find(c => c.slug === params.category)
  const categoryName = matched ? matched.name : params.category

  // Filter posts belonging to category
  const categoryPosts = posts
    .filter(p => slugify(p.category || '') === params.category)
    .map(p => ({
      slug: p.slug,
      title: p.title,
      category: p.category,
      readingTime: p.readingTime,
      coverImage: p.coverImage,
      coverImageAlt: p.coverImageAlt || p.title,
      excerpt: p.excerpt,
      date: p.date
    }))

  const canonicalUrl = `https://vivek-dhoundiyal-portfolio.pages.dev/blog/category/${params.category}/`

  return {
    props: {
      siteData,
      categoryName,
      categorySlug: params.category,
      posts: categoryPosts,
      allCategories,
      seoProps: {
        title: `${categoryName} Frameworks & Playbooks | Vivek Dhoundiyal`,
        description: `Curated commercial strategies, operational playbooks, and research on ${categoryName} by Vivek Dhoundiyal.`,
        canonical: canonicalUrl,
        ogType: 'website',
        breadcrumbs: [
          { name: 'Home', url: 'https://vivek-dhoundiyal-portfolio.pages.dev/' },
          { name: 'Blog', url: 'https://vivek-dhoundiyal-portfolio.pages.dev/blog/' },
          { name: categoryName, url: canonicalUrl }
        ]
      }
    }
  }
}
