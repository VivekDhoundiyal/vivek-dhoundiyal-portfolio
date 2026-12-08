import React from 'react'
import DealCaseStudy from '../../components/DealCaseStudy'
import { getSiteContent } from '../../lib/content'

export default function KreedOnCaseStudyPage({ siteData }) {
  const extraMetric = siteData?.dealsMeta?.kreedonRevenueOrRepeat || '[ADD: revenue or repeat-rate]'

  return (
    <DealCaseStudy
      title="Selling 20+ B2B brand sponsorships and media campaigns"
      company="KreedOn"
      period="Dec 2023 – Oct 2024"
      category="Sports Media Partnerships"
      situation="KreedOn is an Indian sports media platform monetizing digital audiences and athlete coverage through B2B brand sponsorships."
      myRole="Media Sales Manager owning outbound pipeline, discovery calls, commercial proposals, pricing negotiation, and repeat campaign accounts."
      whatIDid={[
        'Built and worked an outbound pipeline of consumer brands and media agencies.',
        'Ran discovery calls with brand marketing stakeholders to match campaign objectives with media inventory.',
        'Drafted commercial sponsorship proposals and negotiated pricing and deliverables.',
        'Managed ongoing client accounts to close repeat brand campaigns.',
      ]}
      verifiedResult="20+ brand sponsorships and media campaigns sold across brands and agencies."
      placeholderResult={extraMetric}
      differently="[ADD: reflection / takeaway for KreedOn]"
      nextCase={{
        label: 'CollegeDunia — institutional B2B sales',
        href: '/work/collegedunia/',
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
        title: 'KreedOn Case Study · Vivek Dhoundiyal',
        description:
          'How Vivek Dhoundiyal sold 20+ B2B brand partnerships, sponsorships, and media campaigns at KreedOn.',
        canonical: 'https://vivekdhoundiyal.online/work/kreedon/',
      },
    },
  }
}
