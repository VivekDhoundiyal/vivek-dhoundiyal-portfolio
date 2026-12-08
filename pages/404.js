import React from 'react'
import Link from 'next/link'
import { ArrowRight } from '../components/Icons'

export default function Custom404() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center py-20 px-4 bg-bg text-fg">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-card border border-border text-xs font-medium uppercase tracking-wider text-accent">
          <span>Page Not Found</span>
        </div>

        <h1 className="font-heading font-bold text-3xl sm:text-5xl tracking-[-0.02em] text-fg leading-tight">
          Looks like this page doesn&apos;t exist.
        </h1>

        <p className="text-sm sm:text-base text-muted-fg leading-[1.6]">
          The requested page may have been moved or retired.
        </p>

        <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/#work"
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-medium bg-accent text-accent-fg hover:opacity-95 transition-opacity"
          >
            <span>Back to Work</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-medium border border-border bg-card hover:border-accent text-fg transition-colors"
          >
            <span>Home</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

export async function getStaticProps() {
  return {
    props: {
      seoProps: {
        title: "404 — Page Not Found | Vivek Dhoundiyal",
        description: "The page you are looking for does not exist.",
        noIndex: true,
        canonical: null
      }
    }
  }
}
