import { useState, useEffect } from 'react'
import { Outfit, Rubik } from 'next/font/google'
import '../styles/globals.css'
import Layout from '../components/Layout'
import Analytics from '../components/Analytics'

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-outfit',
  display: 'swap',
})

const rubik = Rubik({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-rubik',
  display: 'swap',
})

export default function MyApp({ Component, pageProps }) {
  const [theme, setTheme] = useState('light')

  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark')
    setTheme(isDark ? 'dark' : 'light')
  }, [])

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark'
      document.documentElement.classList.toggle('dark', next === 'dark')
      try {
        localStorage.setItem('vd-theme', next)
      } catch {
        // ignore storage errors
      }
      return next
    })
  }

  const getLayout = Component.getLayout || ((page) => (
    <Layout
      siteData={pageProps.siteData}
      seoProps={pageProps.seoProps}
      theme={theme}
      onToggleTheme={toggleTheme}
    >
      {page}
    </Layout>
  ))

  return (
    <div className={`${outfit.variable} ${rubik.variable} font-sans`}>
      <Analytics />
      {getLayout(<Component {...pageProps} />)}
    </div>
  )
}
