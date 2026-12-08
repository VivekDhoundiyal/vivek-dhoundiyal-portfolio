import React, { useState, useEffect } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { ArrowRight } from '../../components/Icons'
import LoginSecurityGuard from '../../components/admin/LoginSecurityGuard'

const BlogStudio = dynamic(() => import('../../components/admin/BlogStudio'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-[#FAFAF8] flex items-center justify-center text-slate-500 font-mono text-xs">
      Loading High-Capacity Blog Studio Engine...
    </div>
  )
})

export default function BlogStudioStandalonePage() {
  const [authState, setAuthState] = useState('UNAUTHENTICATED')
  const [emailInput, setEmailInput] = useState('')
  const [passwordInput, setPasswordInput] = useState('')
  const [authError, setAuthError] = useState('')
  const [currentUser, setCurrentUser] = useState('')
  const [csrfToken, setCsrfToken] = useState(null)

  useEffect(() => {
    const handlePageShow = (event) => {
      if (event.persisted && authState !== 'AUTHENTICATED') {
        setAuthState('UNAUTHENTICATED')
      }
    }
    window.addEventListener('pageshow', handlePageShow)
    return () => window.removeEventListener('pageshow', handlePageShow)
  }, [authState])

  const handleLogin = async (e) => {
    e.preventDefault()
    setAuthError('')
    setAuthState('AUTHENTICATING')

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: emailInput,
          password: passwordInput
        })
      })
      const data = await res.json()
      if (res.ok && data.success) {
        if (data.csrfToken) setCsrfToken(data.csrfToken)
        setCurrentUser(data.user || emailInput)
        setAuthState('AUTHENTICATED')
      } else {
        setAuthState('UNAUTHENTICATED')
        setAuthError(data.error || 'Invalid email or administrator passphrase.')
      }
    } catch (err) {
      setAuthState('UNAUTHENTICATED')
      setAuthError(err.message || 'Network error connecting to security server')
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth?action=logout', {
        method: 'POST',
        credentials: 'include'
      })
    } catch {
      // ignore
    }
    setAuthState('UNAUTHENTICATED')
    setPasswordInput('')
  }

  if (authState !== 'AUTHENTICATED') {
    return (
      <LoginSecurityGuard
        emailInput={emailInput}
        setEmailInput={setEmailInput}
        passwordInput={passwordInput}
        setPasswordInput={setPasswordInput}
        authError={authError}
        authLoading={authState === 'AUTHENTICATING'}
        handleLogin={handleLogin}
      />
    )
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#111318] selection:bg-blue-600/15 selection:text-[#111318]">
      <Head>
        <title>Blog Studio &amp; Publishing Engine — Vivek Dhoundiyal</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <header className="border-b border-[#E5E7EB] bg-white sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="text-xs font-mono text-[#737984] hover:text-[#111318] transition-colors"
            >
              ← Back to CMS Console
            </Link>
            <span className="text-[#E5E7EB]">|</span>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-bold text-[#111318]">Blog Studio Engine</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/blog"
              target="_blank"
              className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1"
            >
              <span>View Public Blog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1 rounded-lg text-xs font-mono text-red-600 hover:bg-red-50 border border-red-200 cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BlogStudio csrfToken={csrfToken} currentUser={currentUser} />
      </main>
    </div>
  )
}

BlogStudioStandalonePage.getLayout = function getLayout(page) {
  return page
}

export async function getStaticProps() {
  return {
    props: {}
  }
}
