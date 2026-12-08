import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export default function ThinkingNotes({ articles = [] }) {
  const latestThree = Array.isArray(articles) ? articles.slice(0, 3) : []

  if (latestThree.length === 0) return null

  return (
    <section
      id="writing"
      aria-labelledby="writing-heading"
      className="py-16 lg:py-24 border-b border-border bg-bg text-fg"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 reveal-on-scroll">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-accent">
              Writing
            </p>
            <h2
              id="writing-heading"
              className="font-heading font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-fg"
            >
              Notes on sales, partnerships, and execution.
            </h2>
          </div>

          <Link
            href="/blog/"
            className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-accent hover:underline underline-offset-4 self-start sm:self-auto"
          >
            <span>All articles</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {latestThree.map((post, idx) => (
            <article
              key={post.slug}
              className={`rounded-2xl bg-card border border-border hover:border-accent hover:-translate-y-0.5 transition-[transform,border-color] duration-200 flex flex-col justify-between p-6 space-y-5 reveal-on-scroll stagger-${idx + 1}`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-muted-fg">
                  <span>{post.category}</span>
                  {post.readingTime && <span className="tabular-nums">{post.readingTime}</span>}
                </div>

                <h3 className="font-heading font-semibold text-lg text-fg leading-snug">
                  <Link
                    href={`/blog/${post.slug}/`}
                    className="hover:text-accent transition-colors"
                  >
                    {post.title}
                  </Link>
                </h3>

                {post.excerpt && (
                  <p className="text-sm text-muted-fg leading-[1.6] line-clamp-3">
                    {post.excerpt}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-border">
                <Link
                  href={`/blog/${post.slug}/`}
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-accent hover:underline underline-offset-4"
                >
                  <span>Read article</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* One-line Archive Row */}
        <p className="text-xs sm:text-sm text-muted-fg pt-2">
          Earlier side projects:{' '}
          <Link href="/work/hiresway/" className="underline underline-offset-4 hover:text-fg">
            Hiresway (paused)
          </Link>
          {', '}
          <Link href="/work/nuvio/" className="underline underline-offset-4 hover:text-fg">
            NUVIO (paused)
          </Link>
          .
        </p>
      </div>
    </section>
  )
}
