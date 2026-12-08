import Head from 'next/head'

const SITE_URL = 'https://vivekdhoundiyal.online'

export default function SeoHead({
  title = 'Vivek Dhoundiyal · B2B Sales & Partnerships · Remote',
  description = 'B2B sales and partnerships professional with 8+ years across enterprise sales, brand partnerships and founding three businesses. Based in Delhi, working remotely with global teams.',
  canonical = `${SITE_URL}/`,
  ogType = 'website',
  ogImage = '/images/og-vivek-dhoundiyal.webp',
  article = null,
  breadcrumbs = null,
  noIndex = false,
}) {
  let normalizedCanonical = canonical
  if (normalizedCanonical && !noIndex) {
    if (!normalizedCanonical.startsWith('http')) {
      normalizedCanonical = `${SITE_URL}${normalizedCanonical.startsWith('/') ? '' : '/'}${normalizedCanonical}`
    }
    normalizedCanonical = normalizedCanonical
      .replace('https://vivek-dhoundiyal-portfolio.pages.dev', SITE_URL)
      .replace('https://vivekdhoundiyal.com', SITE_URL)
    try {
      const parsed = new URL(normalizedCanonical)
      const hasExtension = /\.[a-z0-9]+$/i.test(parsed.pathname)
      if (!hasExtension && !parsed.pathname.endsWith('/')) {
        parsed.pathname = `${parsed.pathname}/`
        normalizedCanonical = parsed.toString()
      }
    } catch {
      if (!normalizedCanonical.endsWith('/') && !/\.[a-z0-9]+$/i.test(normalizedCanonical)) {
        normalizedCanonical = `${normalizedCanonical}/`
      }
    }
  }

  const absoluteOgImage = ogImage.startsWith('http')
    ? ogImage
    : `${SITE_URL}${ogImage.startsWith('/') ? '' : '/'}${ogImage}`

  const isHome = normalizedCanonical === `${SITE_URL}/` || normalizedCanonical === SITE_URL

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person`,
        name: 'Vivek Dhoundiyal',
        jobTitle: 'B2B Sales, Business Development & Partnerships',
        url: `${SITE_URL}/`,
        image: `${SITE_URL}/images/og-vivek-dhoundiyal.webp`,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Delhi',
          addressCountry: 'IN',
        },
        sameAs: [
          'https://www.linkedin.com/in/vivekdhoundiyal',
          'https://x.com/Vivek_Dh_',
          'https://github.com/VivekDhoundiyal',
        ],
        description:
          'B2B sales and partnerships professional with 8+ years across enterprise sales, brand partnerships and founding three businesses. Based in Delhi, working remotely with global teams.',
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: 'Vivek Dhoundiyal',
        publisher: {
          '@id': `${SITE_URL}/#person`,
        },
      },
    ],
  }

  if (!noIndex && normalizedCanonical) {
    const pageSchema = {
      '@type': isHome ? ['WebPage', 'ProfilePage'] : 'WebPage',
      '@id': `${normalizedCanonical}#webpage`,
      url: normalizedCanonical,
      name: title,
      description,
      isPartOf: {
        '@id': `${SITE_URL}/#website`,
      },
    }
    if (isHome) {
      pageSchema.mainEntity = {
        '@id': `${SITE_URL}/#person`,
      }
    }
    structuredData['@graph'].push(pageSchema)
  }

  if (article && !noIndex && normalizedCanonical) {
    structuredData['@graph'].push({
      '@type': 'BlogPosting',
      headline: article.title,
      description: article.excerpt || article.summary,
      image: absoluteOgImage,
      datePublished: article.datePublished || article.date,
      dateModified: article.dateModified || article.datePublished || article.date,
      author: {
        '@id': `${SITE_URL}/#person`,
      },
      publisher: {
        '@id': `${SITE_URL}/#person`,
      },
      mainEntityOfPage: normalizedCanonical,
    })
  }

  if (breadcrumbs && breadcrumbs.length > 0) {
    structuredData['@graph'].push({
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((crumb, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: crumb.name,
        item: crumb.url,
      })),
    })
  }

  const robotsContent = noIndex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'

  return (
    <Head>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      <link key="favicon" rel="icon" href="/favicon.ico" />
      <title key="title">{title}</title>
      <meta key="description" name="description" content={description} />
      {!noIndex && normalizedCanonical && (
        <link key="canonical" rel="canonical" href={normalizedCanonical} />
      )}
      <meta key="robots" name="robots" content={robotsContent} />

      {/* Open Graph */}
      <meta key="og:site_name" property="og:site_name" content="Vivek Dhoundiyal" />
      <meta key="og:title" property="og:title" content={title} />
      <meta key="og:description" property="og:description" content={description} />
      <meta key="og:type" property="og:type" content={ogType} />
      {!noIndex && normalizedCanonical && (
        <meta key="og:url" property="og:url" content={normalizedCanonical} />
      )}
      <meta key="og:image" property="og:image" content={absoluteOgImage} />

      {/* Twitter Cards */}
      <meta key="twitter:card" name="twitter:card" content="summary_large_image" />
      <meta key="twitter:site" name="twitter:site" content="@Vivek_Dh_" />
      <meta key="twitter:creator" name="twitter:creator" content="@Vivek_Dh_" />
      <meta key="twitter:title" name="twitter:title" content={title} />
      <meta key="twitter:description" name="twitter:description" content={description} />
      <meta key="twitter:image" name="twitter:image" content={absoluteOgImage} />

      {/* Structured Data */}
      {!noIndex && (
        <script
          key="schema-graph"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      )}
    </Head>
  )
}
