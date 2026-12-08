import React, { useState, useEffect, useRef, useMemo } from 'react'
import { useRouter } from 'next/router'
import { Search, ArrowRight, X } from 'lucide-react'
import { lockBodyScroll, unlockBodyScroll } from '../lib/bodyScrollLock'

const STATIC_SEARCH_ITEMS = [
  {
    id: 'case-kreedon',
    title: 'KreedOn — 20+ Brand Sponsorships & Media Campaigns',
    type: 'Case Study',
    badge: 'Work',
    category: 'Sales & Partnerships',
    description: 'Media Sales Manager owning outbound pipeline, discovery, proposals, and repeat accounts.',
    url: '/work/kreedon/',
  },
  {
    id: 'case-collegedunia',
    title: 'CollegeDunia — Institutional B2B Sales',
    type: 'Case Study',
    badge: 'Work',
    category: 'Edtech · Institutional',
    description: 'Senior Manager – Business Development selling full-cycle deals to universities and coaching institutes.',
    url: '/work/collegedunia/',
  },
  {
    id: 'case-settlemycar',
    title: 'SettleMyCar & Ventures — 50+ Garages, 1,000+ Orders',
    type: 'Case Study',
    badge: 'Work',
    category: '0→1 Founder',
    description: 'Founded and operated SettleMyCar, Dark Kitchen, and Fixins across B2B sales and ops.',
    url: '/work/settlemycar/',
  },
  {
    id: 'tool-pipeline-math',
    title: 'Pipeline Math Calculator',
    type: 'Tool',
    badge: 'Calculator',
    category: 'Interactive Sales Tool',
    description: 'Convert monthly USD quota, ACV, win rate, and reply rate into required meetings and accounts.',
    url: '/tools/pipeline-math/',
  },
  {
    id: 'page-resume',
    title: 'Resume & Downloadable B2B Sales PDF',
    type: 'Resume',
    badge: 'CV',
    category: 'Credentials',
    description: '8+ years experience across SuperSurge, KreedOn, CollegeDunia, and SettleMyCar.',
    url: '/resume/',
  },
  {
    id: 'section-remote',
    title: 'How I Work Remotely & Time-Zone Overlap',
    type: 'Remote',
    badge: 'Remote',
    category: 'Async & Overlap',
    description: 'Live Delhi IST vs visitor timezone overlap and daily sales stack (Zoho CRM, Apollo, Lusha).',
    url: '/#how-i-work',
  },
  {
    id: 'page-experience',
    title: 'Full Experience Timeline',
    type: 'Experience',
    badge: 'History',
    category: 'Track Record',
    description: 'SuperSurge (Oct 2024–Present) · KreedOn · CollegeDunia · Fixins / Dark Kitchen / SettleMyCar.',
    url: '/experience/',
  },
  {
    id: 'archive-hiresway',
    title: 'Hiresway (Paused Archive)',
    type: 'Archive',
    badge: 'Paused',
    category: 'Earlier Side Project',
    description: 'Archived profile-driven career platform prototype.',
    url: '/work/hiresway/',
  },
  {
    id: 'archive-nuvio',
    title: 'NUVIO (Paused Archive)',
    type: 'Archive',
    badge: 'Paused',
    category: 'Earlier Side Project',
    description: 'Archived client-side PDF workspace prototype.',
    url: '/work/nuvio/',
  },
  {
    id: 'section-contact',
    title: 'Book a Call / Contact Vivek Dhoundiyal',
    type: 'Contact',
    badge: 'Connect',
    category: 'Hire / Discuss',
    description: 'Direct email, LinkedIn, and remote hiring availability.',
    url: '/#contact',
  },
]

export default function SearchModal({ isOpen, onClose, siteData }) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef(null)
  const router = useRouter()

  useEffect(() => {
    if (isOpen) {
      lockBodyScroll()
      setTimeout(() => inputRef.current?.focus(), 50)
      setQuery('')
      setSelectedIndex(0)
      return () => unlockBodyScroll()
    }
  }, [isOpen])

  const items = useMemo(() => {
    const blogItems = (siteData?.thinking || [])
      .filter((t) => t && t.slug && t.status !== 'DRAFT' && !t.noindex)
      .map((t) => ({
        id: `blog-${t.slug}`,
        title: t.title,
        type: 'Article',
        badge: 'Writing',
        category: t.category || 'Writing',
        description: t.excerpt || '',
        url: `/blog/${t.slug}/`,
      }))

    return [...STATIC_SEARCH_ITEMS, ...blogItems]
  }, [siteData])

  const filteredItems = useMemo(() => {
    if (!query.trim()) return items.slice(0, 8)
    const q = query.toLowerCase()
    return items
      .filter(
        (item) =>
          item.title?.toLowerCase().includes(q) ||
          item.description?.toLowerCase().includes(q) ||
          item.category?.toLowerCase().includes(q) ||
          item.type?.toLowerCase().includes(q)
      )
      .slice(0, 10)
  }, [items, query])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        if (filteredItems.length === 0) return
        setSelectedIndex((prev) => (prev + 1) % filteredItems.length)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        if (filteredItems.length === 0) return
        setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length)
      } else if (e.key === 'Enter' && filteredItems[selectedIndex]) {
        e.preventDefault()
        const selected = filteredItems[selectedIndex]
        onClose()
        router.push(selected.url)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, filteredItems, selectedIndex, onClose, router])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 pb-6"
      role="dialog"
      aria-modal="true"
      aria-label="Search site"
    >
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] z-10 text-fg overscroll-contain">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border focus-within:ring-2 focus-within:ring-accent focus-within:ring-inset">
          <Search className="w-4 h-4 text-accent flex-shrink-0" aria-hidden="true" />
          <label htmlFor="site-search-input" className="sr-only">
            Search pages, case studies, and articles
          </label>
          <input
            id="site-search-input"
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
            placeholder="Search deals, calculator, resume, or articles…"
            className="w-full bg-transparent text-sm sm:text-base text-fg placeholder:text-muted-fg outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs text-muted-fg hover:text-fg px-2 min-h-[44px] cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl text-muted-fg hover:text-fg cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center space-y-1.5">
              <p className="text-sm text-fg">
                No matching pages for &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-muted-fg">
                Try KreedOn, CollegeDunia, Pipeline Math, Zoho CRM, or Resume.
              </p>
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onClose()
                    router.push(item.url)
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full text-left p-3.5 rounded-xl transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-accent text-accent-fg'
                      : 'hover:bg-bg text-fg'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded ${
                          isSelected
                            ? 'bg-white/20 text-accent-fg'
                            : 'bg-bg border border-border text-accent'
                        }`}
                      >
                        {item.badge}
                      </span>
                      <span className="text-sm font-medium truncate">
                        {item.title}
                      </span>
                    </div>
                    {item.description && (
                      <p
                        className={`text-xs truncate ${
                          isSelected ? 'opacity-90' : 'text-muted-fg'
                        }`}
                      >
                        {item.description}
                      </p>
                    )}
                  </div>

                  <ArrowRight
                    className={`w-4 h-4 flex-shrink-0 mt-1 ${
                      isSelected ? 'text-accent-fg' : 'text-muted-fg'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              )
            })
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-border flex items-center justify-between text-xs text-muted-fg bg-bg">
          <span>↑ ↓ to navigate · Enter to open · Esc to close</span>
          <span className="tabular-nums">{filteredItems.length} results</span>
        </div>
      </div>
    </div>
  )
}
