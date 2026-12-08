import React from 'react'
import { getSiteContent } from '../../lib/content'
import HireswayCaseStudy from '../../components/hiresway/HireswayCaseStudy'

export default function HireswayWorkPage({ siteData }) {
  return <HireswayCaseStudy siteData={siteData} />
}

export async function getStaticProps() {
  const fullSiteData = getSiteContent()
  const hiresway = fullSiteData?.hiresway || fullSiteData?.careeros || {}
  const siteData = {
    profile: fullSiteData?.profile || {},
    modalContact: fullSiteData?.modalContact || {},
    hiresway
  }

  return {
    props: {
      siteData,
      seoProps: {
        title: 'Hiresway (Paused Archive) · Vivek Dhoundiyal',
        description: hiresway.seo?.description || 'Archived product case study for Hiresway (currently paused).',
        canonical: 'https://vivekdhoundiyal.online/work/hiresway/',
      }
    }
  }
}
