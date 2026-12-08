import React, { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import LoginSecurityGuard from '../components/admin/LoginSecurityGuard'

const CMSPanel = dynamic(() => import('../components/admin/CMSPanel'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-ink-950 flex items-center justify-center text-slate-400 font-mono text-xs">
      Loading CMS Console...
    </div>
  )
})

export default function AdminDashboard() {
  // Explicit 3-state auth machine: 'UNAUTHENTICATED' | 'AUTHENTICATING' | 'AUTHENTICATED'
  // Initial state is ALWAYS strictly 'UNAUTHENTICATED'.
  const [authState, setAuthState] = useState('UNAUTHENTICATED')
  const [emailInput, setEmailInput] = useState('')
  const [passwordInput, setPasswordInput] = useState('')
  const [authError, setAuthError] = useState('')
  const [currentUser, setCurrentUser] = useState('')
  const [csrfToken, setCsrfToken] = useState(null)
  const [cmsContent, setCmsContent] = useState(null)

  // Defend against browser back-forward cache (bfcache)
  useEffect(() => {
    const handlePageShow = (event) => {
      if (event.persisted && authState !== 'AUTHENTICATED') {
        setAuthState('UNAUTHENTICATED')
        setCmsContent(null)
      }
    }
    window.addEventListener('pageshow', handlePageShow)
    return () => window.removeEventListener('pageshow', handlePageShow)
  }, [authState])

  // Explicit manual login handler ONLY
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
          password: passwordInput,
        }),
      })

      const data = await res.json()
      if (res.ok && data.success) {
        // Fetch fresh draft content strictly upon authenticated session
        const contentRes = await fetch('/api/content?mode=draft', { credentials: 'include', cache: 'no-store' })
        if (!contentRes.ok) {
          throw new Error('Failed to load draft content')
        }
        const contentData = await contentRes.json()
        setCmsContent(contentData)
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

  // Explicit logout handler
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
    setCmsContent(null)
    setPasswordInput('')
  }

  // Component Boundary: If NOT strictly 'AUTHENTICATED', render ONLY LoginSecurityGuard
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

  // When strictly AUTHENTICATED, mount CMSPanel
  return (
    <CMSPanel
      initialContent={cmsContent}
      currentUser={currentUser}
      csrfToken={csrfToken}
      onLogout={handleLogout}
    />
  )
}

AdminDashboard.getLayout = function getLayout(page) {
  return page
}

export async function getStaticProps() {
  return {
    props: {
      isAuthenticated: false,
      initialContent: null,
      csrfToken: null
    }
  }
}
