import React from 'react'
import { getSiteContent } from '../../lib/content'
import NuvioCaseStudy from '../../components/nuvio/NuvioCaseStudy'

export default function NuvioWorkPage({ siteData }) {
  return <NuvioCaseStudy siteData={siteData} />
}

export async function getStaticProps() {
  const fullSiteData = getSiteContent()
  const nuvio = fullSiteData?.nuvio || {}
  const siteData = {
    profile: fullSiteData?.profile || {},
    modalContact: fullSiteData?.modalContact || {},
    nuvio
  }

  return {
    props: {
      siteData,
      seoProps: {
        title: 'NUVIO (Paused Archive) · Vivek Dhoundiyal',
        description: nuvio.seo?.description || 'Archived product case study for NUVIO (currently paused).',
        canonical: 'https://vivekdhoundiyal.online/work/nuvio/',
      }
    }
  }
}
