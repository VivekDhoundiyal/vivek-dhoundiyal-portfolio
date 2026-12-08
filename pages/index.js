import React from 'react'
import { getSiteContent } from '../lib/content'
import Hero from '../components/Hero'
import WhatIDo from '../components/WhatIDo'
import SelectedDeals from '../components/SelectedDeals'
import ProofOfWorkSection from '../components/ProofOfWorkSection'
import ExperienceSection from '../components/ExperienceSection'
import EducationCertificationsSection from '../components/EducationCertificationsSection'
import HowIWorkRemotely from '../components/HowIWorkRemotely'
import ThinkingNotes from '../components/ThinkingNotes'
import TestimonialsSection from '../components/TestimonialsSection'
import ContactSection from '../components/ContactSection'
import { useScrollReveal } from '../lib/useScrollReveal'

export default function Home({ siteData, hasHeroPhoto = false }) {
  useScrollReveal([siteData])

  const {
    profile,
    hero,
    dealsMeta,
    thinking,
    contact,
    social,
    testimonials,
    remoteSetup,
    hubspotUsed,
  } = siteData || {}

  return (
    <div className="space-y-0">
      <Hero profile={profile} hero={hero} hasHeroPhoto={hasHeroPhoto} />
      <WhatIDo />
      <SelectedDeals dealsMeta={dealsMeta} />
      <ProofOfWorkSection />
      <ExperienceSection />
      <EducationCertificationsSection />
      <HowIWorkRemotely remoteSetup={remoteSetup} hubspotUsed={hubspotUsed} />
      <ThinkingNotes articles={thinking} />
      <TestimonialsSection testimonials={testimonials} />
      <ContactSection contact={contact} profile={profile} social={social} />
    </div>
  )
}

export async function getStaticProps() {
  const fs = await import('node:fs')
  const path = await import('node:path')
  const { getAllPosts } = await import('../lib/posts')
  const siteData = getSiteContent()
  const posts = getAllPosts()
  const hasHeroPhoto = fs.existsSync(
    path.join(process.cwd(), 'public', 'images', 'vivek-photo.webp')
  )

  const slimThinking = (posts || []).slice(0, 20).map((p) => ({
    slug: p.slug,
    title: p.title,
    category: p.category || 'Writing',
    readingTime: p.readingTime || '',
    excerpt: p.excerpt || '',
    date: p.date || '',
  }))

  const syncedSiteData = {
    profile: {
      name: siteData?.profile?.name || 'Vivek Dhoundiyal',
      email: siteData?.profile?.email || 'VivekDhoundiyal2901@gmail.com',
      linkedin: siteData?.profile?.linkedin || 'https://www.linkedin.com/in/vivekdhoundiyal',
      x: siteData?.profile?.x || 'https://x.com/Vivek_Dh_',
      github: siteData?.profile?.github || 'https://github.com/VivekDhoundiyal',
      calendlyUrl: siteData?.profile?.calendlyUrl || '[ADD: calendly URL]',
    },
    hero: siteData?.hero || {},
    dealsMeta: siteData?.dealsMeta || {},
    remoteSetup: siteData?.remoteSetup || '[ADD: e.g. dedicated workspace, power + internet backup]',
    hubspotUsed: siteData?.hubspotUsed || '[ADD: HubSpot if used]',
    testimonials: siteData?.testimonials || [],
    contact: siteData?.contact || {},
    social: siteData?.social || {},
    modalContact: siteData?.modalContact || {},
    thinking: slimThinking,
  }

  return {
    props: {
      siteData: syncedSiteData,
      hasHeroPhoto,
      seoProps: {
        title: 'Vivek Dhoundiyal · B2B Sales & Partnerships · Remote',
        description:
          'B2B sales and partnerships professional with 8+ years across enterprise sales, brand partnerships and founding three businesses. Based in Delhi, working remotely with global teams.',
        canonical: 'https://vivekdhoundiyal.online/',
      },
    },
  }
}
