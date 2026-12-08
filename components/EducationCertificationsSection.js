import React from 'react'
import { ExternalLink, GraduationCap, Award } from 'lucide-react'

const CERTIFICATES = [
  {
    id: 'google-pm',
    name: 'Google Project Management',
    issuer: 'Coursera, Aug 2026',
    url: 'https://coursera.org/verify/professional-cert/3QGWMKPNG7ZR',
  },
  {
    id: 'innovation-management-leeds',
    name: 'Innovation Management',
    issuer: 'University of Leeds, FutureLearn',
    url: 'https://www.futurelearn.com/certificates/qrf9auc',
  },
  {
    id: 'data-science-101-ibm',
    name: 'Data Science 101',
    issuer: 'IBM, Credly',
    url: 'https://www.credly.com/badges/9f04e63a-1e2c-4c6e-997f-821d12350f1f/linked_in_profile',
  },
]

export default function EducationCertificationsSection() {
  return (
    <section
      id="education"
      aria-labelledby="education-heading"
      className="py-12 border-b border-border bg-bg text-fg"
    >
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-6 sm:p-7 rounded-2xl bg-card border border-border flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div
              className="w-10 h-10 rounded-xl bg-accent-soft text-accent flex items-center justify-center flex-shrink-0"
              aria-hidden="true"
            >
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h2
                id="education-heading"
                className="font-heading font-semibold text-lg text-fg"
              >
                B.Tech Mechanical Engineering
              </h2>
              <p className="text-sm text-muted-fg">
                Manav Rachna International University · 2014–2018 · Languages: English (professional), Hindi (native)
              </p>
            </div>
          </div>

          <ul
            className="flex flex-wrap items-center gap-3 lg:justify-end"
            aria-label="Verified certificates"
          >
            {CERTIFICATES.map((cert) => (
              <li key={cert.id}>
                <a
                  href={cert.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl bg-bg border border-border hover:border-accent text-xs sm:text-sm text-fg transition-colors"
                >
                  <Award className="w-4 h-4 text-accent flex-shrink-0" aria-hidden="true" />
                  <span className="font-medium">{cert.name}</span>
                  <span className="text-muted-fg hidden sm:inline">({cert.issuer})</span>
                  <ExternalLink className="w-3.5 h-3.5 text-muted-fg flex-shrink-0" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
