import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { Search, Sun, Moon, Menu, X, Calendar } from 'lucide-react'
import { lockBodyScroll, unlockBodyScroll } from '../lib/bodyScrollLock'
import { isUnfilledPlaceholder } from '../lib/placeholders'
import DevPlaceholder from './DevPlaceholder'

export default function Navigation({
  onOpenSearch,
  profile = {},
  theme = 'light',
  onToggleTheme,
}) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const router = useRouter()

  const calendlyUrl = profile?.calendlyUrl || '[ADD: calendly URL]'
  const hasCalendly = !isUnfilledPlaceholder(calendlyUrl)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (mobileMenuOpen) {
      lockBodyScroll()
      return () => unlockBodyScroll()
    }
  }, [mobileMenuOpen])

  useEffect(() => {
    const closeMenu = () => setMobileMenuOpen(false)
    router.events?.on('routeChangeStart', closeMenu)
    return () => router.events?.off('routeChangeStart', closeMenu)
  }, [router])

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName
      const isEditable =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        document.activeElement?.isContentEditable
      if (e.key === '/' && !isEditable) {
        e.preventDefault()
        onOpenSearch?.()
      }
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onOpenSearch, mobileMenuOpen])

  const navItems = [
    { label: 'Work', href: '/#work' },
    { label: 'Experience', href: '/#experience' },
    { label: 'How I work', href: '/#how-i-work' },
    { label: 'Writing', href: '/blog/' },
  ]

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 border-b ${
        scrolled
          ? 'bg-bg/95 backdrop-blur-sm border-border'
          : 'bg-bg border-transparent'
      }`}
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link
          href="/"
          className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-2.5 -ml-2 font-heading font-bold text-lg tracking-tight text-fg hover:text-accent transition-colors"
        >
          <span>VD</span>
          <span className="sr-only"> — Vivek Dhoundiyal home</span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive =
              item.href === '/blog/'
                ? router.pathname.startsWith('/blog')
                : false
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`inline-flex items-center min-h-[44px] px-3.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-accent'
                    : 'text-muted-fg hover:text-fg'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Right Utility & Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => onOpenSearch?.()}
            aria-label="Search"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-2.5 sm:px-3 rounded-xl border border-border bg-card text-muted-fg hover:text-fg hover:border-accent transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline text-xs font-medium">Search</span>
            <kbd
              aria-hidden="true"
              className="hidden lg:inline-flex items-center justify-center px-1.5 py-0.5 text-[11px] font-mono rounded bg-bg border border-border text-muted-fg"
            >
              /
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => onToggleTheme?.()}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border border-border bg-card text-muted-fg hover:text-fg hover:border-accent transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          {hasCalendly ? (
            <a
              href={calendlyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-accent text-accent-fg text-sm font-medium hover:opacity-95 transition-opacity"
            >
              <Calendar className="w-4 h-4" aria-hidden="true" />
              <span>Book a call</span>
            </a>
          ) : (
            <DevPlaceholder label="[ADD: calendly URL]" className="hidden sm:inline-flex" />
          )}

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border border-border bg-card text-fg hover:border-accent transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-border bg-card px-4 py-4 space-y-1"
        >
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center min-h-[44px] px-3 rounded-xl text-base font-medium text-fg hover:bg-bg hover:text-accent transition-colors"
            >
              {item.label}
            </Link>
          ))}
          {hasCalendly ? (
            <a
              href={calendlyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-accent text-accent-fg text-sm font-medium"
            >
              <Calendar className="w-4 h-4" aria-hidden="true" />
              <span>Book a call</span>
            </a>
          ) : (
            <div className="pt-2">
              <DevPlaceholder label="[ADD: calendly URL]" />
            </div>
          )}
        </nav>
      )}
    </header>
  )
}
