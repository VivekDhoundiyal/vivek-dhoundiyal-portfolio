import React from 'react'
import DealCaseStudy from '../../components/DealCaseStudy'
import { getSiteContent } from '../../lib/content'

export default function CollegeDuniaCaseStudyPage({ siteData }) {
  const collegeduniaMetric =
    siteData?.dealsMeta?.collegeduniaDealsOrAcv || '[ADD: deals closed / ACV in USD]'

  return (
    <DealCaseStudy
      title="Full-cycle institutional business development for universities and coaching institutes"
      company="CollegeDunia Web Pvt. Ltd."
      period="Apr 2023 – Sep 2023"
      category="Institutional Sales · Edtech"
      situation="CollegeDunia sells student acquisition and digital visibility partnerships to higher-education universities and test-prep coaching institutes across India."
      myRole="Senior Manager – Business Development responsible for full-cycle B2B acquisition from target account outreach through contract close."
      whatIDid={[
        'Identified and prospected target universities, coaching institutes, and education businesses.',
        'Led discovery conversations directly with senior institutional decision-makers.',
        'Prepared commercial proposals aligned to enrollment goals and institutional budgets.',
        'Negotiated commercial pricing and guided accounts through agreement closure.',
      ]}
      verifiedResult={null}
      placeholderResult={collegeduniaMetric}
      differently="[ADD: reflection / takeaway for CollegeDunia]"
      nextCase={{
        label: 'SettleMyCar & ventures — 0→1 founder',
        href: '/work/settlemycar/',
      }}
    />
  )
}

export async function getStaticProps() {
  const fullSiteData = getSiteContent()
  return {
    props: {
      siteData: {
        profile: fullSiteData?.profile || {},
        modalContact: fullSiteData?.modalContact || {},
        dealsMeta: fullSiteData?.dealsMeta || {},
      },
      seoProps: {
        title: 'CollegeDunia Case Study · Vivek Dhoundiyal',
        description:
          'Full-cycle B2B business development across universities and coaching institutes at CollegeDunia.',
        canonical: 'https://vivekdhoundiyal.online/work/collegedunia/',
      },
    },
  }
}
