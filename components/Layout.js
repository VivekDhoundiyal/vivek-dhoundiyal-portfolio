import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Navigation from './Navigation'
import Footer from './Footer'
import SearchModal from './SearchModal'
import ContactModal from './ContactModal'
import SeoHead from './SeoHead'
import { useScrollReveal } from '../lib/useScrollReveal'

export default function Layout({
  children,
  siteData,
  seoProps,
  theme = 'light',
  onToggleTheme,
}) {
  const router = useRouter()
  useScrollReveal([router.asPath])

  const [searchOpen, setSearchOpen] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)

  useEffect(() => {
    const handleOpenContact = () => setContactOpen(true)
    window.addEventListener('vd:open-contact', handleOpenContact)
    return () => window.removeEventListener('vd:open-contact', handleOpenContact)
  }, [])

  const profile = siteData?.profile || {}
  const modalContact = siteData?.modalContact || {}

  return (
    <div className="min-h-screen flex flex-col bg-bg text-fg font-sans antialiased overflow-x-clip w-full">
      <SeoHead {...seoProps} />

      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navigation
        onOpenSearch={() => setSearchOpen(true)}
        profile={profile}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />

      <main id="main-content" className="flex-1 w-full overflow-x-clip">
        {children}
      </main>

      <Footer profile={profile} />

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        siteData={siteData}
      />

      <ContactModal
        isOpen={contactOpen}
        onClose={() => setContactOpen(false)}
        modalData={modalContact}
      />
    </div>
  )
}
