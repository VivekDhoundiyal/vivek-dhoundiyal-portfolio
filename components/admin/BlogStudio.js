import React, { useState, useEffect, useMemo, useRef } from 'react'
import Link from 'next/link'
import {
  ARTICLE_STATUSES,
  ARTICLE_CATEGORIES,
  DEFAULT_AUTHOR,
  slugify,
  calculateReadingTime,
  normalizeArticle,
  validateArticleRecord
} from '../../lib/articles'
import { SearchIcon, CheckIcon, CloseIcon, ArrowRight, ArrowUpRight, CopyIcon } from '../Icons'

// Status badge styling mapping
const STATUS_COLORS = {
  IDEA: 'bg-slate-100 text-slate-700 border-slate-300',
  RESEARCH: 'bg-sky-50 text-sky-700 border-sky-300',
  OUTLINE: 'bg-indigo-50 text-indigo-700 border-indigo-300',
  DRAFT: 'bg-amber-50 text-amber-800 border-amber-300',
  'FACT CHECK': 'bg-orange-50 text-orange-800 border-orange-300',
  'EDITORIAL REVIEW': 'bg-purple-50 text-purple-800 border-purple-300',
  APPROVED: 'bg-teal-50 text-teal-800 border-teal-300',
  PUBLISHED: 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold'
}

// IndexedDB Helper for Client-Side High-Capacity Database (supports 10,000+ items without 5MB localStorage limits)
const DB_NAME = 'BlogStudioDB'
const DB_VERSION = 1
const STORE_NAME = 'articles'

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return reject(new Error('IndexedDB not supported'))
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = (e) => {
      const db = e.target.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' })
        store.createIndex('slug', 'slug', { unique: false })
        store.createIndex('status', 'status', { unique: false })
        store.createIndex('category', 'category', { unique: false })
        store.createIndex('updatedAt', 'updatedAt', { unique: false })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function idbGetAll() {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const req = store.getAll()
    req.onsuccess = () => resolve(req.result || [])
    req.onerror = () => reject(req.error)
  })
}

async function idbPutMany(articles) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    articles.forEach(art => store.put(art))
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

async function idbDelete(id) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    store.delete(id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export default function BlogStudio({ csrfToken, currentUser }) {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusMessage, setStatusMessage] = useState('')

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortBy, setSortBy] = useState('date')
  const [sortOrder, setSortOrder] = useState('desc')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)

  // Editor Modal
  const [editingArticle, setEditingArticle] = useState(null)
  const [editorTab, setEditorTab] = useState('edit') // 'edit' or 'preview'
  const [editorErrors, setEditorErrors] = useState([])
  const [editorWarnings, setEditorWarnings] = useState([])

  // Bulk Import Modal
  const [showImportModal, setShowImportModal] = useState(false)
  const [importFormat, setImportFormat] = useState('csv')
  const [importText, setImportText] = useState('')
  const [isImporting, setIsImporting] = useState(false)
  const [importProgress, setImportProgress] = useState(0)
  const [importStats, setImportStats] = useState(null)
  const [importReport, setImportReport] = useState([])

  // Initial Load: IndexedDB + Server Fallback
  useEffect(() => {
    async function initData() {
      setLoading(true)
      try {
        let stored = []
        try {
          stored = await idbGetAll()
        } catch (e) {
          console.warn('IndexedDB not ready:', e)
        }

        if (stored && stored.length > 0) {
          setArticles(stored.map(normalizeArticle))
        } else {
          // Fetch from API or static seed
          const res = await fetch('/api/articles?all=true', { credentials: 'include' })
          if (res.ok) {
            const data = await res.json()
            const items = (data.articles || []).map(normalizeArticle)
            setArticles(items)
            try {
              await idbPutMany(items)
            } catch (e) {
              console.warn('Failed seeding IndexedDB:', e)
            }
          }
        }
      } catch (err) {
        console.error('Failed initializing Blog Studio data:', err)
      } finally {
        setLoading(false)
      }
    }
    initData()
  }, [])

  // Filter & Sort Logic (Virtual pagination to handle 10,000+ items smoothly)
  const filteredArticles = useMemo(() => {
    let list = [...articles]

    if (selectedStatus !== 'All') {
      list = list.filter(a => (a.status || 'IDEA').toUpperCase() === selectedStatus.toUpperCase())
    }

    if (selectedCategory !== 'All') {
      list = list.filter(a => a.category?.toLowerCase() === selectedCategory.toLowerCase())
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      list = list.filter(a =>
        a.title?.toLowerCase().includes(q) ||
        a.slug?.toLowerCase().includes(q) ||
        a.excerpt?.toLowerCase().includes(q) ||
        a.tags?.some(t => t.toLowerCase().includes(q)) ||
        a.searchIntent?.toLowerCase().includes(q)
      )
    }

    list.sort((a, b) => {
      let comp = 0
      if (sortBy === 'title') {
        comp = (a.title || '').localeCompare(b.title || '')
      } else if (sortBy === 'status') {
        comp = (a.status || '').localeCompare(b.status || '')
      } else {
        const dateA = a.publishedAt || a.updatedAt || a.createdAt || ''
        const dateB = b.publishedAt || b.updatedAt || b.createdAt || ''
        comp = dateA.localeCompare(dateB)
      }
      return sortOrder === 'asc' ? comp : -comp
    })

    return list
  }, [articles, selectedStatus, selectedCategory, searchQuery, sortBy, sortOrder])

  // Pagination Slice
  const totalPages = Math.ceil(filteredArticles.length / pageSize) || 1
  const paginatedArticles = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredArticles.slice(start, start + pageSize)
  }, [filteredArticles, currentPage, pageSize])

  // Metrics
  const metrics = useMemo(() => {
    const total = articles.length
    const published = articles.filter(a => a.status === 'PUBLISHED').length
    const approved = articles.filter(a => a.status === 'APPROVED').length
    const review = articles.filter(a => ['EDITORIAL REVIEW', 'FACT CHECK'].includes(a.status)).length
    const drafts = articles.filter(a => ['DRAFT', 'OUTLINE', 'RESEARCH', 'IDEA'].includes(a.status)).length
    const needsSources = articles.filter(a => !a.sources && a.status === 'PUBLISHED').length
    return { total, published, approved, review, drafts, needsSources }
  }, [articles])

  // Create New Article
  const handleCreateNew = () => {
    const newArt = normalizeArticle({
      id: `art_${Date.now()}`,
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      category: 'Entrepreneurship & Startups',
      author: DEFAULT_AUTHOR,
      tags: [],
      status: 'IDEA',
      searchIntent: '',
      seoTitle: '',
      seoDescription: '',
      coverImage: '',
      coverImageAlt: '',
      sources: '',
      editorialReviewStatus: {
        reviewedBy: '',
        notes: '',
        passedChecklist: false
      }
    })
    setEditingArticle(newArt)
    setEditorTab('edit')
    setEditorErrors([])
    setEditorWarnings([])
  }

  // Edit Existing Article
  const handleEdit = (article) => {
    setEditingArticle(JSON.parse(JSON.stringify(article)))
    setEditorTab('edit')
    const val = validateArticleRecord(article, articles)
    setEditorErrors(val.errors)
    setEditorWarnings(val.warnings)
  }

  // Save Article (IndexedDB + API)
  const handleSaveArticle = async () => {
    if (!editingArticle) return
    const val = validateArticleRecord(editingArticle, articles)

    if (!val.isValid) {
      setEditorErrors(val.errors)
      setEditorWarnings(val.warnings)
      return
    }

    const normalized = val.normalized
    const updatedList = [...articles]
    const idx = updatedList.findIndex(a => a.id === normalized.id)

    if (idx >= 0) {
      updatedList[idx] = normalized
    } else {
      updatedList.unshift(normalized)
    }

    setArticles(updatedList)
    setEditingArticle(null)
    setStatusMessage(`Article "${normalized.title}" saved successfully!`)
    setTimeout(() => setStatusMessage(''), 4000)

    // Save to IndexedDB
    try {
      await idbPutMany([normalized])
    } catch (e) {
      console.warn('IDB save error:', e)
    }

    // Save to server API if available
    try {
      await fetch('/api/articles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken || ''
        },
        credentials: 'include',
        body: JSON.stringify({ article: normalized, syncToMdx: normalized.status === 'PUBLISHED' })
      })
    } catch (e) {
      console.log('Saved locally (offline or static build mode).')
    }
  }

  // Delete Article
  const handleDeleteArticle = async (id, title) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return
    const updated = articles.filter(a => a.id !== id)
    setArticles(updated)
    try {
      await idbDelete(id)
    } catch (e) {
      console.warn('IDB delete error:', e)
    }

    try {
      await fetch(`/api/articles?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { 'X-CSRF-Token': csrfToken || '' },
        credentials: 'include'
      })
    } catch (e) {
      // Local fallback
    }

    setStatusMessage(`Deleted article "${title}".`)
    setTimeout(() => setStatusMessage(''), 3000)
  }

  // Export Full Catalog JSON
  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(articles, null, 2))
    const downloadAnchor = document.createElement('a')
    downloadAnchor.setAttribute('href', dataStr)
    downloadAnchor.setAttribute('download', `articles_catalog_${new Date().toISOString().split('T')[0]}.json`)
    document.body.appendChild(downloadAnchor)
    downloadAnchor.click()
    downloadAnchor.remove()
  }

  // Export CSV
  const handleExportCSV = () => {
    const headers = [
      'id',
      'title',
      'slug',
      'status',
      'category',
      'author',
      'publishedAt',
      'seoTitle',
      'seoDescription',
      'searchIntent',
      'coverImage',
      'coverImageAlt',
      'sources',
      'tags',
      'excerpt'
    ]

    const csvRows = [headers.join(',')]
    articles.forEach(a => {
      const row = [
        `"${a.id || ''}"`,
        `"${(a.title || '').replace(/"/g, '""')}"`,
        `"${a.slug || ''}"`,
        `"${a.status || 'IDEA'}"`,
        `"${(a.category || '').replace(/"/g, '""')}"`,
        `"${(a.author || '').replace(/"/g, '""')}"`,
        `"${a.publishedAt || a.createdAt || ''}"`,
        `"${(a.seoTitle || '').replace(/"/g, '""')}"`,
        `"${(a.seoDescription || '').replace(/"/g, '""')}"`,
        `"${(a.searchIntent || '').replace(/"/g, '""')}"`,
        `"${a.coverImage || ''}"`,
        `"${(a.coverImageAlt || '').replace(/"/g, '""')}"`,
        `"${(a.sources || '').replace(/"/g, '""')}"`,
        `"${(a.tags || []).join('; ')}"`,
        `"${(a.excerpt || '').replace(/"/g, '""')}"`
      ]
      csvRows.push(row.join(','))
    })

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `articles_export_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  // High-performance asynchronous streaming bulk parser (supports 10,000+ items without browser freezing)
  const handleProcessBulkImport = async () => {
    if (!importText.trim()) return
    setIsImporting(true)
    setImportProgress(0)
    setImportReport([])

    const report = []
    const validArticles = []
    const existingSlugs = new Set(articles.map(a => a.slug.toLowerCase()))
    const existingTitles = new Set(articles.map(a => a.title.toLowerCase()))

    let parsedRows = []

    if (importFormat === 'json') {
      try {
        const raw = JSON.parse(importText)
        parsedRows = Array.isArray(raw) ? raw : [raw]
      } catch (err) {
        alert('Invalid JSON syntax: ' + err.message)
        setIsImporting(false)
        return
      }
    } else {
      // CSV simple streaming line parser
      const lines = importText.split(/\r?\n/).filter(line => line.trim().length > 0)
      if (lines.length < 2) {
        alert('CSV must contain a header row and at least one data row.')
        setIsImporting(false)
        return
      }

      // Parse header
      const headers = lines[0].split(',').map(h => h.replace(/^["']|["']$/g, '').trim())

      for (let i = 1; i < lines.length; i++) {
        // Regex to handle quoted CSV fields
        const regex = /(?:,|\n|^)("(?:(?:"")*[^"]*)*"|[^",\n]*|(?:\n|$))/g
        const row = []
        let match
        while ((match = regex.exec(lines[i])) !== null) {
          let val = match[1] || ''
          if (val.startsWith('"') && val.endsWith('"')) {
            val = val.slice(1, -1).replace(/""/g, '"')
          }
          row.push(val)
          if (regex.lastIndex >= lines[i].length) break
        }

        const obj = {}
        headers.forEach((h, colIdx) => {
          obj[h] = row[colIdx] || ''
        })
        parsedRows.push(obj)
      }
    }

    const totalRows = parsedRows.length
    const BATCH_SIZE = 150

    // Process rows in asynchronous chunks with UI event-loop yields
    for (let i = 0; i < totalRows; i += BATCH_SIZE) {
      const chunk = parsedRows.slice(i, i + BATCH_SIZE)

      chunk.forEach((row, idx) => {
        const rowNum = i + idx + 1
        const title = (row.title || row.Title || '').trim()
        const rawSlug = (row.slug || row.Slug || '').trim()
        const slug = rawSlug ? slugify(rawSlug) : slugify(title)

        // Rule: Imported records MUST NEVER default to PUBLISHED!
        // Always set imported items to IDEA or DRAFT unless explicitly approved.
        let status = (row.status || 'IDEA').toUpperCase()
        if (status === 'PUBLISHED') {
          // Demote automatically unless it has an explicit review note
          if (!row.editorialReviewStatus?.passedChecklist) {
            status = 'DRAFT'
          }
        }
        if (!ARTICLE_STATUSES.includes(status)) status = 'IDEA'

        if (!title) {
          report.push({ row: rowNum, title: 'Untitled', error: 'Missing article title', status: 'REJECTED' })
          return
        }

        if (!slug) {
          report.push({ row: rowNum, title, error: 'Could not generate valid slug', status: 'REJECTED' })
          return
        }

        if (existingSlugs.has(slug)) {
          report.push({ row: rowNum, title, error: `Duplicate slug "${slug}" already exists in database`, status: 'REJECTED' })
          return
        }

        if (existingTitles.has(title.toLowerCase())) {
          report.push({ row: rowNum, title, error: 'Duplicate title warning (imported anyway)', status: 'WARNING' })
        }

        const norm = normalizeArticle({
          id: row.id || `art_${slug.replace(/-/g, '_')}_${Date.now()}_${idx}`,
          title,
          slug,
          excerpt: row.excerpt || row.Excerpt || '',
          content: row.content || row.body || row.Body || '',
          category: row.category || row.Category || 'Entrepreneurship & Startups',
          author: row.author || row.Author || DEFAULT_AUTHOR,
          tags: row.tags ? (typeof row.tags === 'string' ? row.tags.split(';') : row.tags) : [],
          status,
          searchIntent: row.searchIntent || row.primaryTopic || '',
          seoTitle: row.seoTitle || title,
          seoDescription: row.seoDescription || row.excerpt || '',
          coverImage: row.coverImage || '',
          coverImageAlt: row.coverImageAlt || title,
          sources: row.sources || ''
        })

        existingSlugs.add(slug)
        existingTitles.add(title.toLowerCase())
        validArticles.push(norm)
      })

      setImportProgress(Math.round(((i + chunk.length) / totalRows) * 100))
      // Yield to browser UI thread to keep animations and progress bar silky 60fps
      await new Promise(resolve => setTimeout(resolve, 0))
    }

    setImportReport(report)
    setImportStats({
      total: totalRows,
      valid: validArticles.length,
      rejected: report.filter(r => r.status === 'REJECTED').length,
      warnings: report.filter(r => r.status === 'WARNING').length
    })

    if (validArticles.length > 0) {
      const merged = [...validArticles, ...articles]
      setArticles(merged)
      try {
        await idbPutMany(validArticles)
      } catch (e) {
        console.warn('IDB bulk put error:', e)
      }

      // Try bulk saving to server catalog
      try {
        await fetch('/api/articles', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-Token': csrfToken || ''
          },
          credentials: 'include',
          body: JSON.stringify({ action: 'bulk_save', articles: validArticles })
        })
      } catch (e) {
        // Fallback
      }
    }

    setIsImporting(false)
  }

  return (
    <div className="space-y-6 text-[#111318]">
      {/* Top Banner / Navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-[#E5E7EB] shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#2563EB] font-bold">
              Publishing Engine &amp; Technical SEO
            </span>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-blue-50 text-blue-700 border border-blue-200">
              10k+ Record Capacity
            </span>
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#111318]">
            Blog Studio
          </h2>
          <p className="text-xs text-[#555B66] mt-0.5">
            Scalable editorial workflow, schema validation, multi-state publishing, and technical SEO controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCreateNew}
            className="px-4 py-2.5 rounded-xl bg-[#111318] text-white hover:bg-[#2563EB] transition-colors text-xs font-semibold flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <span>+ New Article</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowImportModal(true)
              setImportReport([])
              setImportStats(null)
              setImportText('')
            }}
            className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E7EB] text-[#111318] hover:bg-slate-50 transition-colors text-xs font-semibold flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <span>📥 Bulk Import</span>
          </button>

          <div className="relative group">
            <button
              type="button"
              className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E7EB] text-[#111318] hover:bg-slate-50 transition-colors text-xs font-semibold flex items-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <span>📤 Export Data ▾</span>
            </button>
            <div className="absolute right-0 mt-1 w-44 rounded-xl bg-white border border-[#E5E7EB] shadow-lg py-1.5 hidden group-hover:block z-20">
              <button
                type="button"
                onClick={handleExportJSON}
                className="w-full text-left px-3.5 py-1.5 text-xs text-[#111318] hover:bg-slate-50"
              >
                Export JSON Catalog
              </button>
              <button
                type="button"
                onClick={handleExportCSV}
                className="w-full text-left px-3.5 py-1.5 text-xs text-[#111318] hover:bg-slate-50"
              >
                Export CSV Spreadsheet
              </button>
            </div>
          </div>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-mono flex items-center justify-between">
          <span>✓ {statusMessage}</span>
          <button type="button" onClick={() => setStatusMessage('')} className="text-emerald-600 hover:text-emerald-900">
            ✕
          </button>
        </div>
      )}

      {/* Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-white border border-[#E5E7EB] shadow-2xs">
          <div className="text-[11px] font-mono uppercase text-[#737984]">Catalog Total</div>
          <div className="text-2xl font-extrabold text-[#111318] mt-1">{metrics.total}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Records in Database</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-emerald-200/80 shadow-2xs">
          <div className="text-[11px] font-mono uppercase text-emerald-700">Published Live</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">{metrics.published}</div>
          <div className="text-[10px] text-emerald-700 mt-0.5">In Sitemaps &amp; Public SSG</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E5E7EB] shadow-2xs">
          <div className="text-[11px] font-mono uppercase text-teal-700">Approved</div>
          <div className="text-2xl font-extrabold text-teal-600 mt-1">{metrics.approved}</div>
          <div className="text-[10px] text-teal-700 mt-0.5">Ready for next deployment</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E5E7EB] shadow-2xs">
          <div className="text-[11px] font-mono uppercase text-purple-700">In Review</div>
          <div className="text-2xl font-extrabold text-purple-600 mt-1">{metrics.review}</div>
          <div className="text-[10px] text-purple-700 mt-0.5">Fact check &amp; editorial</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E5E7EB] shadow-2xs">
          <div className="text-[11px] font-mono uppercase text-amber-700">Drafts &amp; Ideas</div>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">{metrics.drafts}</div>
          <div className="text-[10px] text-amber-700 mt-0.5">Editorial pipeline WIP</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E5E7EB] shadow-2xs">
          <div className="text-[11px] font-mono uppercase text-orange-700">Needs Sources</div>
          <div className="text-2xl font-extrabold text-orange-600 mt-1">{metrics.needsSources}</div>
          <div className="text-[10px] text-orange-700 mt-0.5">Factual review required</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-[#E5E7EB] shadow-2xs space-y-4">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <SearchIcon className="w-4 h-4 text-[#737984] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Search by title, slug, topic, search intent, or tags..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-[#FAFAF8] border border-[#E5E7EB] rounded-xl text-[#111318] placeholder-[#737984] focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          {/* Category Dropdown */}
          <div className="flex items-center gap-2">
            <select
              value={selectedCategory}
              onChange={e => {
                setSelectedCategory(e.target.value)
                setCurrentPage(1)
              }}
              className="px-3 py-2 text-xs bg-[#FAFAF8] border border-[#E5E7EB] rounded-xl text-[#111318] focus:outline-none focus:border-[#2563EB]"
            >
              <option value="All">All Categories</option>
              {ARTICLE_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="px-3 py-2 text-xs bg-[#FAFAF8] border border-[#E5E7EB] rounded-xl text-[#111318] focus:outline-none focus:border-[#2563EB]"
            >
              <option value="date">Sort by Date</option>
              <option value="title">Sort by Title</option>
              <option value="status">Sort by Workflow State</option>
            </select>

            <button
              type="button"
              onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
              className="p-2 text-xs bg-[#FAFAF8] border border-[#E5E7EB] rounded-xl hover:bg-slate-100"
              title="Toggle sort direction"
            >
              {sortOrder === 'asc' ? '▲ Asc' : '▼ Desc'}
            </button>
          </div>
        </div>

        {/* Workflow State Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
          <span className="text-[11px] font-mono text-[#737984] uppercase mr-1">Status:</span>
          {['All', ...ARTICLE_STATUSES].map(st => {
            const isSelected = selectedStatus === st
            return (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setSelectedStatus(st)
                  setCurrentPage(1)
                }}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                  isSelected
                    ? 'bg-[#111318] text-white border-[#111318]'
                    : 'bg-white text-[#555B66] border-[#E5E7EB] hover:bg-slate-50'
                }`}
              >
                {st}
              </button>
            )
          })}
        </div>
      </div>

      {/* Articles Table (Virtual Paginated Slice) */}
      <div className="rounded-2xl bg-white border border-[#E5E7EB] shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-[#E5E7EB] text-[#737984] font-mono uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4">Workflow State</th>
                <th className="py-3 px-4">Article Title &amp; Slug</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Reading Time</th>
                <th className="py-3 px-4">Updated / Published</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {paginatedArticles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#737984] font-mono">
                    No articles found matching active filters.
                  </td>
                </tr>
              ) : (
                paginatedArticles.map(art => {
                  const val = validateArticleRecord(art, articles)
                  const hasErrors = !val.isValid
                  const hasWarnings = val.warnings.length > 0
                  return (
                    <tr key={art.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] uppercase font-semibold border ${STATUS_COLORS[art.status] || STATUS_COLORS.IDEA}`}>
                          {art.status}
                        </span>
                      </td>

                      <td className="py-3 px-4 max-w-md">
                        <div className="font-semibold text-[#111318] line-clamp-1">
                          {art.title || '(Untitled Draft)'}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 text-[11px] font-mono text-[#737984]">
                          <span>/blog/{art.slug}/</span>
                          {art.status === 'PUBLISHED' && (
                            <Link
                              href={`/blog/${art.slug}/`}
                              target="_blank"
                              className="text-[#2563EB] hover:underline flex items-center gap-0.5"
                            >
                              <span>view live</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </Link>
                          )}
                        </div>

                        {(hasErrors || hasWarnings) && (
                          <div className="mt-1 flex items-center gap-1.5 text-[10px] font-mono">
                            {hasErrors && (
                              <span className="text-red-600 bg-red-50 px-1.5 py-0.2 rounded border border-red-200">
                                ✕ {val.errors.length} error{val.errors.length > 1 ? 's' : ''}
                              </span>
                            )}
                            {hasWarnings && (
                              <span className="text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200" title={val.warnings.join(' | ')}>
                                ⚠ {val.warnings.length} warning{val.warnings.length > 1 ? 's' : ''}
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="text-slate-700 font-medium">{art.category}</span>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap font-mono text-[#737984]">
                        {calculateReadingTime(art.content)}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap font-mono text-[#737984]">
                        {art.publishedAt || art.updatedAt || art.createdAt || '—'}
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                        <button
                          type="button"
                          onClick={() => handleEdit(art)}
                          className="px-2.5 py-1 rounded-lg bg-white border border-[#E5E7EB] hover:bg-slate-100 text-[#111318] font-medium cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteArticle(art.id, art.title)}
                          className="px-2 py-1 rounded-lg text-red-600 hover:bg-red-50 font-medium cursor-pointer"
                          title="Delete article"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-slate-50 border-t border-[#E5E7EB] text-xs">
          <div className="text-[#737984]">
            Showing <span className="font-semibold text-[#111318]">{filteredArticles.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}</span> to{' '}
            <span className="font-semibold text-[#111318]">{Math.min(currentPage * pageSize, filteredArticles.length)}</span> of{' '}
            <span className="font-semibold text-[#111318]">{filteredArticles.length}</span> articles
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[#737984]">Rows:</span>
            <select
              value={pageSize}
              onChange={e => {
                setPageSize(Number(e.target.value))
                setCurrentPage(1)
              }}
              className="px-2 py-1 rounded-md border border-[#E5E7EB] bg-white text-xs"
            >
              <option value={15}>15</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>

            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              className="px-3 py-1 rounded-md border border-[#E5E7EB] bg-white disabled:opacity-40 hover:bg-slate-100 cursor-pointer"
            >
              Previous
            </button>

            <span className="px-2 font-mono text-[#111318]">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              className="px-3 py-1 rounded-md border border-[#E5E7EB] bg-white disabled:opacity-40 hover:bg-slate-100 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* ARTICLE EDITOR MODAL */}
      {editingArticle && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-5xl bg-white rounded-3xl border border-[#E5E7EB] shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-[#E5E7EB] flex items-center justify-between bg-[#FAFAF8]">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#2563EB] font-bold">
                  Editorial Studio &amp; SEO Inspector
                </div>
                <h3 className="text-lg font-extrabold text-[#111318]">
                  {editingArticle.title || 'Untitled Article'}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center rounded-xl bg-slate-200/80 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setEditorTab('edit')}
                    className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                      editorTab === 'edit' ? 'bg-white text-[#111318] shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Edit Article
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorTab('preview')}
                    className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                      editorTab === 'preview' ? 'bg-white text-[#111318] shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Live Preview
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setEditingArticle(null)}
                  className="p-2 text-slate-500 hover:text-black rounded-lg hover:bg-slate-100"
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">
              {/* Validation Alerts */}
              {editorErrors.length > 0 && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 space-y-1">
                  <div className="font-bold uppercase font-mono">Blocking Issues:</div>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {editorErrors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {editorWarnings.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-1">
                  <div className="font-bold uppercase font-mono">Quality &amp; SEO Warnings:</div>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {editorWarnings.map((warn, i) => (
                      <li key={i}>{warn}</li>
                    ))}
                  </ul>
                </div>
              )}

              {editorTab === 'edit' ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Column: Core Fields */}
                  <div className="lg:col-span-8 space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-[#111318] block mb-1">
                        Article Title *
                      </label>
                      <input
                        type="text"
                        value={editingArticle.title}
                        onChange={e => {
                          const val = e.target.value
                          setEditingArticle(prev => ({
                            ...prev,
                            title: val,
                            slug: prev.slug || slugify(val),
                            seoTitle: prev.seoTitle || val
                          }))
                        }}
                        placeholder="e.g. How to Validate a Business Idea Before Investing Time and Money"
                        className="w-full px-3.5 py-2 text-sm bg-white border border-[#E5E7EB] rounded-xl text-[#111318] focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-semibold text-[#111318]">URL Slug *</label>
                          <button
                            type="button"
                            onClick={() => setEditingArticle(prev => ({ ...prev, slug: slugify(prev.title) }))}
                            className="text-[11px] text-[#2563EB] hover:underline"
                          >
                            Auto-Slugify
                          </button>
                        </div>
                        <input
                          type="text"
                          value={editingArticle.slug}
                          onChange={e => setEditingArticle(prev => ({ ...prev, slug: slugify(e.target.value) }))}
                          placeholder="validate-business-idea"
                          className="w-full px-3.5 py-2 text-xs font-mono bg-white border border-[#E5E7EB] rounded-xl text-[#111318] focus:outline-none focus:border-[#2563EB]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-[#111318] block mb-1">Category *</label>
                        <select
                          value={editingArticle.category}
                          onChange={e => setEditingArticle(prev => ({ ...prev, category: e.target.value }))}
                          className="w-full px-3.5 py-2 text-xs bg-white border border-[#E5E7EB] rounded-xl text-[#111318] focus:outline-none focus:border-[#2563EB]"
                        >
                          {ARTICLE_CATEGORIES.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-[#111318] block mb-1">
                        Executive Excerpt (Meta Fallback)
                      </label>
                      <textarea
                        rows={2}
                        value={editingArticle.excerpt}
                        onChange={e => setEditingArticle(prev => ({ ...prev, excerpt: e.target.value }))}
                        placeholder="Concise 1–2 sentence summary of the article's strategic thesis..."
                        className="w-full px-3.5 py-2 text-xs bg-white border border-[#E5E7EB] rounded-xl text-[#111318] focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-[#111318]">Article Body (Markdown) *</label>
                        <span className="text-[11px] font-mono text-[#737984]">
                          {editingArticle.content ? editingArticle.content.split(/\s+/).filter(Boolean).length : 0} words · {calculateReadingTime(editingArticle.content)}
                        </span>
                      </div>
                      <textarea
                        rows={14}
                        value={editingArticle.content}
                        onChange={e => setEditingArticle(prev => ({ ...prev, content: e.target.value }))}
                        placeholder="# Heading 1&#10;&#10;Write clean markdown article body with ## Section Headings, lists, blockquotes, and tables..."
                        className="w-full p-3.5 text-xs font-mono bg-slate-50 border border-[#E5E7EB] rounded-xl text-[#111318] focus:outline-none focus:border-[#2563EB] leading-relaxed"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-[#111318] block mb-1">
                        Source URLs &amp; Research Notes (For Factual Verification)
                      </label>
                      <textarea
                        rows={2}
                        value={editingArticle.sources}
                        onChange={e => setEditingArticle(prev => ({ ...prev, sources: e.target.value }))}
                        placeholder="List peer-reviewed studies, primary case studies, or operational datasets supporting factual claims..."
                        className="w-full px-3.5 py-2 text-xs font-mono bg-white border border-[#E5E7EB] rounded-xl text-[#111318] focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>
                  </div>

                  {/* Right Column: SEO & Editorial Controls */}
                  <div className="lg:col-span-4 space-y-4 bg-slate-50 p-4 rounded-2xl border border-[#E5E7EB]">
                    <div>
                      <label className="text-xs font-semibold text-[#111318] block mb-1">
                        Workflow State *
                      </label>
                      <select
                        value={editingArticle.status}
                        onChange={e => setEditingArticle(prev => ({ ...prev, status: e.target.value }))}
                        className={`w-full px-3 py-2 text-xs rounded-xl font-semibold border ${STATUS_COLORS[editingArticle.status]}`}
                      >
                        {ARTICLE_STATUSES.map(st => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Only <span className="font-bold text-emerald-700">PUBLISHED</span> articles generate public static HTML and sitemap URLs.
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-[#111318]">SEO Title</label>
                        <span className={`text-[10px] font-mono ${
                          editingArticle.seoTitle?.length >= 30 && editingArticle.seoTitle?.length <= 60
                            ? 'text-emerald-600'
                            : 'text-amber-600'
                        }`}>
                          {editingArticle.seoTitle?.length || 0}/60 chars
                        </span>
                      </div>
                      <input
                        type="text"
                        value={editingArticle.seoTitle}
                        onChange={e => setEditingArticle(prev => ({ ...prev, seoTitle: e.target.value }))}
                        placeholder="Google SERP Title (30–60 chars)"
                        className="w-full px-3 py-1.5 text-xs bg-white border border-[#E5E7EB] rounded-xl text-[#111318]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-[#111318]">Meta Description</label>
                        <span className={`text-[10px] font-mono ${
                          editingArticle.seoDescription?.length >= 120 && editingArticle.seoDescription?.length <= 160
                            ? 'text-emerald-600'
                            : 'text-amber-600'
                        }`}>
                          {editingArticle.seoDescription?.length || 0}/160 chars
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        value={editingArticle.seoDescription}
                        onChange={e => setEditingArticle(prev => ({ ...prev, seoDescription: e.target.value }))}
                        placeholder="Concise, click-worthy snippet (120–160 chars)"
                        className="w-full px-3 py-1.5 text-xs bg-white border border-[#E5E7EB] rounded-xl text-[#111318]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-[#111318] block mb-1">Primary Search Intent</label>
                      <input
                        type="text"
                        value={editingArticle.searchIntent}
                        onChange={e => setEditingArticle(prev => ({ ...prev, searchIntent: e.target.value }))}
                        placeholder="e.g. how to validate a b2b startup idea"
                        className="w-full px-3 py-1.5 text-xs bg-white border border-[#E5E7EB] rounded-xl text-[#111318]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-[#111318] block mb-1">Featured Cover Image Path</label>
                      <input
                        type="text"
                        value={editingArticle.coverImage}
                        onChange={e => setEditingArticle(prev => ({ ...prev, coverImage: e.target.value }))}
                        placeholder="/images/blog/business-idea-validation-roadmap.png"
                        className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-[#E5E7EB] rounded-xl text-[#111318]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-[#111318] block mb-1">Image Alt Text *</label>
                      <input
                        type="text"
                        value={editingArticle.coverImageAlt}
                        onChange={e => setEditingArticle(prev => ({ ...prev, coverImageAlt: e.target.value }))}
                        placeholder="Descriptive alt text for accessibility and Google Images"
                        className="w-full px-3 py-1.5 text-xs bg-white border border-[#E5E7EB] rounded-xl text-[#111318]"
                      />
                    </div>

                    {/* Pre-Approval Quality Checklist */}
                    <div className="pt-2 border-t border-slate-200">
                      <div className="text-[11px] font-bold uppercase font-mono text-[#2563EB] mb-2">
                        Pre-Approval Quality Checklist
                      </div>
                      <div className="space-y-1.5 text-xs text-[#374151]">
                        <label className="flex items-start gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editingArticle.editorialReviewStatus?.passedChecklist || false}
                            onChange={e =>
                              setEditingArticle(prev => ({
                                ...prev,
                                editorialReviewStatus: {
                                  ...(prev.editorialReviewStatus || {}),
                                  passedChecklist: e.target.checked
                                }
                              }))
                            }
                            className="mt-0.5 rounded text-[#2563EB]"
                          />
                          <span>Editorial quality review completed (no thin content, factual claims verified, original analysis included).</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* LIVE PREVIEW TAB */
                <div className="p-6 rounded-2xl bg-[#FAFAF8] border border-[#E5E7EB] space-y-6 max-w-3xl mx-auto">
                  <div className="space-y-2 border-b border-slate-200 pb-4">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#2563EB] border border-blue-200">
                      {editingArticle.category}
                    </span>
                    <h1 className="text-3xl font-extrabold text-[#111318]">
                      {editingArticle.title || 'Untitled Article'}
                    </h1>
                    <div className="text-xs font-mono text-[#737984]">
                      By {editingArticle.author} · {calculateReadingTime(editingArticle.content)}
                    </div>
                  </div>

                  <div className="prose prose-slate max-w-none text-xs sm:text-sm whitespace-pre-wrap leading-relaxed font-sans">
                    {editingArticle.content || '(No body content written yet.)'}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-5 border-t border-[#E5E7EB] flex items-center justify-between bg-[#FAFAF8]">
              <div className="text-xs font-mono text-[#737984]">
                ID: {editingArticle.id}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingArticle(null)}
                  className="px-4 py-2 rounded-xl border border-[#E5E7EB] bg-white text-xs font-medium hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveArticle}
                  className="px-5 py-2 rounded-xl bg-[#111318] text-white hover:bg-[#2563EB] transition-colors text-xs font-semibold cursor-pointer shadow-xs"
                >
                  Save &amp; Apply Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BULK IMPORT MODAL (Supports 10,000+ records) */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-3xl bg-white rounded-3xl border border-[#E5E7EB] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
            <div className="p-5 border-b border-[#E5E7EB] flex items-center justify-between bg-[#FAFAF8]">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#2563EB] font-bold">
                  High-Capacity Data Pipeline
                </span>
                <h3 className="text-lg font-extrabold text-[#111318]">
                  Bulk Content Import (CSV &amp; JSON)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="p-2 text-slate-500 hover:text-black rounded-lg"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 text-xs text-blue-900 space-y-1">
                <div className="font-bold">Golden Publishing Rule:</div>
                <p>
                  Imported articles default strictly to <span className="font-bold">IDEA</span> or <span className="font-bold">DRAFT</span> state. Articles are never automatically published into public sitemaps upon import.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-[#111318]">Format:</span>
                <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                  <input
                    type="radio"
                    name="importFormat"
                    value="csv"
                    checked={importFormat === 'csv'}
                    onChange={() => setImportFormat('csv')}
                  />
                  <span>CSV (Comma Separated)</span>
                </label>
                <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                  <input
                    type="radio"
                    name="importFormat"
                    value="json"
                    checked={importFormat === 'json'}
                    onChange={() => setImportFormat('json')}
                  />
                  <span>JSON Array</span>
                </label>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#111318] block mb-1">
                  Paste Raw {importFormat.toUpperCase()} Data
                </label>
                <textarea
                  rows={8}
                  value={importText}
                  onChange={e => setImportText(e.target.value)}
                  placeholder={
                    importFormat === 'csv'
                      ? 'title,slug,category,status,author,excerpt,content,searchIntent,sources\n"Scale B2B Operations","scale-b2b-ops","Business Operations","IDEA","Vivek Dhoundiyal","Summary text","Article markdown body","b2b ops guide","https://research.org"'
                      : '[\n  {\n    "title": "Scaling B2B Operations",\n    "slug": "scale-b2b-ops",\n    "category": "Business Operations",\n    "status": "IDEA"\n  }\n]'
                  }
                  className="w-full p-3 text-xs font-mono bg-slate-50 border border-[#E5E7EB] rounded-xl text-[#111318] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              {isImporting && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono text-[#2563EB]">
                    <span>Processing batches asynchronously...</span>
                    <span>{importProgress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] transition-all duration-200"
                      style={{ width: `${importProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {importStats && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-[#E5E7EB] space-y-3">
                  <div className="grid grid-cols-4 gap-2 text-center text-xs">
                    <div className="p-2 bg-white rounded-xl border border-slate-200">
                      <div className="text-[10px] text-slate-500 font-mono">TOTAL ROWS</div>
                      <div className="text-base font-bold text-[#111318]">{importStats.total}</div>
                    </div>
                    <div className="p-2 bg-white rounded-xl border border-emerald-200">
                      <div className="text-[10px] text-emerald-700 font-mono">VALID ROWS</div>
                      <div className="text-base font-bold text-emerald-600">{importStats.valid}</div>
                    </div>
                    <div className="p-2 bg-white rounded-xl border border-red-200">
                      <div className="text-[10px] text-red-700 font-mono">REJECTED</div>
                      <div className="text-base font-bold text-red-600">{importStats.rejected}</div>
                    </div>
                    <div className="p-2 bg-white rounded-xl border border-amber-200">
                      <div className="text-[10px] text-amber-700 font-mono">WARNINGS</div>
                      <div className="text-base font-bold text-amber-600">{importStats.warnings}</div>
                    </div>
                  </div>

                  {importReport.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-[11px] font-bold font-mono text-[#737984] uppercase">
                        Import Audit Log:
                      </div>
                      <div className="max-h-40 overflow-y-auto space-y-1 text-[11px] font-mono divide-y divide-slate-200">
                        {importReport.map((rep, i) => (
                          <div key={i} className="py-1 flex items-center justify-between">
                            <span>Row {rep.row}: &ldquo;{rep.title}&rdquo;</span>
                            <span className={rep.status === 'REJECTED' ? 'text-red-600 font-bold' : 'text-amber-700'}>
                              {rep.error}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-5 border-t border-[#E5E7EB] flex items-center justify-end gap-2 bg-[#FAFAF8]">
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="px-4 py-2 rounded-xl border border-[#E5E7EB] bg-white text-xs font-medium hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                disabled={isImporting || !importText.trim()}
                onClick={handleProcessBulkImport}
                className="px-5 py-2 rounded-xl bg-[#111318] text-white hover:bg-[#2563EB] disabled:opacity-50 transition-colors text-xs font-semibold cursor-pointer shadow-xs"
              >
                {isImporting ? 'Streaming & Parsing...' : 'Run Bulk Import'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
