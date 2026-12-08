import React from 'react'
import Link from 'next/link'

export default function Footer({ profile = {} }) {
  const email = profile?.email || 'VivekDhoundiyal2901@gmail.com'
  const linkedin = profile?.linkedin || 'https://www.linkedin.com/in/vivekdhoundiyal'
  const xUrl = profile?.x || 'https://x.com/Vivek_Dh_'
  const github = profile?.github || 'https://github.com/VivekDhoundiyal'

  const navLinks = [
    { label: 'Work', href: '/#work' },
    { label: 'Experience', href: '/#experience' },
    { label: 'How I work', href: '/#how-i-work' },
    { label: 'Writing', href: '/blog/' },
    { label: 'Resume', href: '/resume/' },
  ]

  return (
    <footer id="footer" className="w-full border-t border-border bg-card text-fg py-12">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-border">
          <div className="space-y-1.5">
            <div className="font-heading font-bold text-lg text-fg">
              Vivek Dhoundiyal
            </div>
            <p className="text-sm text-muted-fg">
              Open to full-time remote roles · B2B Sales &amp; Partnerships
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="inline-flex items-center min-h-[44px] text-sm text-muted-fg hover:text-accent transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-muted-fg">
          <p>© 2026 Vivek Dhoundiyal</p>

          <div className="flex flex-wrap items-center gap-5">
            <a
              href={linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center min-h-[44px] hover:text-accent transition-colors"
            >
              LinkedIn
            </a>
            <a
              href={xUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center min-h-[44px] hover:text-accent transition-colors"
            >
              X
            </a>
            <a
              href={github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center min-h-[44px] hover:text-accent transition-colors"
            >
              GitHub
            </a>
            <a
              href={`mailto:${email}`}
              className="inline-flex items-center min-h-[44px] hover:text-accent transition-colors"
            >
              {email}
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
