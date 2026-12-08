import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/router'

// Authoritative mapping of the homepage DOM sections to dedicated transparent WebP avatar poses
const SECTION_AVATAR_MAP = {
  hero: {
    src: '/images/avatars/avatar-wave.webp',
    pngFallback: '/images/avatars/avatar-wave.png',
    alt: 'Vivek welcoming you',
    label: 'Welcome'
  },
  capabilities: {
    src: '/images/avatars/avatar-growth.webp',
    pngFallback: '/images/avatars/avatar-growth.png',
    alt: 'Vivek presenting capabilities & growth outcomes',
    label: 'Capabilities'
  },
  tools: {
    src: '/images/avatars/avatar-laptop-thumbs-up.webp',
    pngFallback: '/images/avatars/avatar-laptop-thumbs-up.png',
    alt: 'Vivek with laptop and thumbs up showcasing applied tools and systems',
    label: 'Applied Tools'
  },
  experience: {
    src: '/images/avatars/avatar-confident.webp',
    pngFallback: '/images/avatars/avatar-confident.png',
    alt: 'Vivek standing confidently, commercial leadership & track record',
    label: 'Experience'
  },
  education: {
    src: '/images/avatars/avatar-thinking.webp',
    pngFallback: '/images/avatars/avatar-thinking.png',
    alt: 'Vivek thinking with idea lightbulb, academic credentials and certifications',
    label: 'Credentials'
  },
  work: {
    src: '/images/avatars/avatar-working.webp',
    pngFallback: '/images/avatars/avatar-working.png',
    alt: 'Vivek building and typing on laptop, ventures and product executions',
    label: 'Ventures & Work'
  },
  blog: {
    src: '/images/avatars/avatar-point-up.webp',
    pngFallback: '/images/avatars/avatar-point-up.png',
    alt: 'Vivek pointing up along growth arrow, articles and insights',
    label: 'Insights & Blog'
  },
  contact: {
    src: '/images/avatars/avatar-lets-talk.webp',
    pngFallback: '/images/avatars/avatar-lets-talk.png',
    alt: "Vivek holding coffee mug inviting Let's Talk",
    label: "Let's Talk"
  },
  footer: {
    src: '/images/avatars/avatar-thumbs-up.webp',
    pngFallback: '/images/avatars/avatar-thumbs-up.png',
    alt: 'Vivek giving thumbs up, concluding journey',
    label: 'Sign-off'
  }
}

// Aliases for section sub-anchors
const SECTION_ALIASES = {
  'what-i-do': 'capabilities',
  'tools': 'tools',
  'education-certifications': 'education',
  'entrepreneurial': 'work',
  'thinking': 'blog',
  'about': 'contact',
  'about-contact': 'contact'
}

// 9 Homepage Sections in strict top-to-bottom DOM order
const SECTION_IDS = [
  'hero',
  'capabilities',
  'tools',
  'experience',
  'education',
  'work',
  'blog',
  'contact',
  'footer'
]

// All extracted avatar asset paths for eager preloading
const ALL_AVATAR_SOURCES = [
  '/images/avatars/avatar-growth.webp',
  '/images/avatars/avatar-point.webp',
  '/images/avatars/avatar-laptop-thumbs-up.webp',
  '/images/avatars/avatar-confident.webp',
  '/images/avatars/avatar-thinking.webp',
  '/images/avatars/avatar-working.webp',
  '/images/avatars/avatar-point-up.webp',
  '/images/avatars/avatar-lets-talk.webp',
  '/images/avatars/avatar-thumbs-up.webp',
  '/images/avatars/avatar-wave.webp'
]

export default function AnimatedAvatarCompanion() {
  const router = useRouter()
  const isHomepage = router.pathname === '/'

  const [activeSection, setActiveSection] = useState('hero')
  const [avoidanceState, setAvoidanceState] = useState('default') // 'default' | 'shift-up' | 'shift-left' | 'shift-up-left' | 'hidden'
  const containerRef = useRef(null)

  // Resolve avatar data for current section with fallback to hero
  const targetAvatar = SECTION_AVATAR_MAP[activeSection] || SECTION_AVATAR_MAP.hero
  const [currentAvatar, setCurrentAvatar] = useState(targetAvatar)
  const [outgoingAvatar, setOutgoingAvatar] = useState(null)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const transitionTimeoutRef = useRef(null)

  // 1. Preload all avatar assets on mount to eliminate image decode delay
  useEffect(() => {
    if (typeof window === 'undefined') return
    ALL_AVATAR_SOURCES.forEach(src => {
      const img = new Image()
      img.src = src
    })
  }, [])

  // 2. Collision Detection & Dynamic Avoidance Strategy
  const evaluateCollision = useCallback(() => {
    if (typeof window === 'undefined') return

    // Immediately hide if any modal, search overlay, or mobile drawer is open
    const isModalOpen = Boolean(
      document.querySelector('[role="dialog"]') ||
      document.querySelector('.fixed.inset-0.z-50') ||
      document.body.dataset.modalOpen === 'true' ||
      document.body.style.overflow === 'hidden' ||
      document.body.classList.contains('overflow-hidden') ||
      document.documentElement.classList.contains('overflow-hidden')
    )
    if (isModalOpen) {
      setAvoidanceState('hidden')
      return
    }

    const companionEl = containerRef.current
    if (!companionEl) return

    const isDesktop = window.innerWidth >= 1024
    // Strict specification dimensions:
    // Desktop: ~135-150px height, 20-24px margin
    // Mobile: ~80-90px height, clearance above mobile nav bar
    const avatarWidth = isDesktop ? 104 : 68
    const avatarHeight = isDesktop ? 142 : 86
    const baseRight = isDesktop ? 22 : 14
    const baseBottom = isDesktop ? 22 : 76 // 76px sits cleanly 12px above 64px mobile nav bar

    const winW = window.innerWidth
    const winH = window.innerHeight

    // Query candidate interactive elements and important CTA controls in the viewport
    const interactiveElements = document.querySelectorAll(
      'button, a, input, textarea, select, [role="button"], [data-avatar-avoid]'
    )

    const candidates = []
    const checkZoneTop = winH - (avatarHeight + 140)
    const checkZoneLeft = winW - (avatarWidth + 140)

    for (let i = 0; i < interactiveElements.length; i++) {
      const el = interactiveElements[i]
      if (companionEl.contains(el)) continue
      if (el.offsetWidth === 0 && el.offsetHeight === 0) continue

      const rect = el.getBoundingClientRect()
      // Skip large content container cards (such as 500px article cards) which have ample clickable surface
      if (el.tagName === 'A' && rect.width > 220 && rect.height > 80) continue

      // Filter only compact buttons, links, inputs, and controls actually visible in the lower-right quadrant
      if (rect.bottom > checkZoneTop && rect.top < winH && rect.right > checkZoneLeft && rect.left < winW) {
        candidates.push(rect)
      }
    }

    // Safety clearance margin around buttons
    const padding = 12

    const doesOverlap = (testRect) => {
      return candidates.some(cand => !(
        testRect.right + padding < cand.left ||
        testRect.left - padding > cand.right ||
        testRect.bottom + padding < cand.top ||
        testRect.top - padding > cand.bottom
      ))
    }

    // Position 0: Default anchored bottom-right
    const pos0 = {
      left: winW - baseRight - avatarWidth,
      right: winW - baseRight,
      top: winH - baseBottom - avatarHeight,
      bottom: winH - baseBottom
    }

    if (!doesOverlap(pos0)) {
      setAvoidanceState('default')
      return
    }

    // Position 1: Shift upward
    const shiftY = isDesktop ? 64 : 48
    const pos1 = {
      ...pos0,
      top: pos0.top - shiftY,
      bottom: pos0.bottom - shiftY
    }
    if (pos1.top >= 75 && !doesOverlap(pos1)) {
      setAvoidanceState('shift-up')
      return
    }

    // Position 2: Shift inward (left)
    const shiftX = isDesktop ? 86 : 60
    const pos2 = {
      ...pos0,
      left: pos0.left - shiftX,
      right: pos0.right - shiftX
    }
    if (pos2.left >= 16 && !doesOverlap(pos2)) {
      setAvoidanceState('shift-left')
      return
    }

    // Position 3: Shift upward and inward
    const pos3 = {
      ...pos0,
      top: pos0.top - shiftY,
      bottom: pos0.bottom - shiftY,
      left: pos0.left - shiftX,
      right: pos0.right - shiftX
    }
    if (pos3.top >= 75 && pos3.left >= 16 && !doesOverlap(pos3)) {
      setAvoidanceState('shift-up-left')
      return
    }

    // Position 4 (Fallback): If no safe clear space exists, temporarily hide
    setAvoidanceState('hidden')
  }, [])

  // 3. Active Section Detection using viewport geometry + IntersectionObserver
  useEffect(() => {
    if (!isHomepage || typeof window === 'undefined') return

    // Check for initial URL hash navigation (e.g. #experience)
    if (window.location.hash) {
      const hash = window.location.hash.replace('#', '')
      const mapped = SECTION_ALIASES[hash] || hash
      if (SECTION_AVATAR_MAP[mapped]) {
        setActiveSection(mapped)
      }
    }

    let ticking = false

    const evaluateActiveSection = () => {
      const scrollY = window.scrollY
      const viewportHeight = window.innerHeight
      const docHeight = document.documentElement.scrollHeight

      // Fast-path: Top of page (Hero)
      if (scrollY < 120) {
        setActiveSection('hero')
        evaluateCollision()
        return
      }

      // Fast-path: Bottom of page (Footer)
      if (scrollY + viewportHeight >= docHeight - 70) {
        setActiveSection('footer')
        evaluateCollision()
        return
      }

      // Reading focal line is at ~35% down the viewport (immune to offsetParent issues)
      const viewportFocalY = viewportHeight * 0.35

      // Check most specific/nested sections first (#tools lives inside #capabilities)
      const orderedCheckIds = [
        'tools',
        'hero',
        'capabilities',
        'experience',
        'education',
        'work',
        'blog',
        'contact',
        'footer'
      ]

      let matchedSection = null

      for (const id of orderedCheckIds) {
        const el = document.getElementById(id)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        if (viewportFocalY >= rect.top && viewportFocalY < rect.bottom) {
          matchedSection = id
          break
        }
      }

      if (matchedSection) {
        setActiveSection(matchedSection)
      }

      // Re-evaluate collision avoidance on scroll
      evaluateCollision()
    }

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          evaluateActiveSection()
          ticking = false
        })
        ticking = true
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll, { passive: true })
    window.addEventListener('vd:modal-state-change', evaluateCollision)

    // Also attach IntersectionObserver for reactive entry detection
    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 120) {
          setActiveSection('hero')
          return
        }
        if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 70) {
          setActiveSection('footer')
          return
        }

        const visibleEntries = entries.filter(e => e.isIntersecting)
        if (visibleEntries.length > 0) {
          visibleEntries.sort((a, b) => b.intersectionRatio - a.intersectionRatio)
          const dominant = visibleEntries[0]
          const id = dominant?.target?.id
          const mappedId = SECTION_ALIASES[id] || id
          if (mappedId && SECTION_AVATAR_MAP[mappedId]) {
            setActiveSection(mappedId)
          }
        }
      },
      {
        root: null,
        rootMargin: '-15% 0px -35% 0px',
        threshold: [0.15, 0.35, 0.6]
      }
    )

    SECTION_IDS.forEach(id => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    // Initial evaluation
    evaluateActiveSection()

    // MutationObserver to catch modal open/close events
    const mutationObserver = new MutationObserver(() => {
      evaluateCollision()
    })
    mutationObserver.observe(document.body, { attributes: true, attributeFilter: ['style', 'class', 'data-modal-open'] })

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
      window.removeEventListener('vd:modal-state-change', evaluateCollision)
      observer.disconnect()
      mutationObserver.disconnect()
    }
  }, [isHomepage, evaluateCollision])

  // 4. Smooth 200ms Crossfade Transition (within 180-250ms specification)
  useEffect(() => {
    if (targetAvatar.src === currentAvatar.src) return

    if (transitionTimeoutRef.current) {
      clearTimeout(transitionTimeoutRef.current)
    }

    setOutgoingAvatar(currentAvatar)
    setIsTransitioning(true)

    transitionTimeoutRef.current = setTimeout(() => {
      setCurrentAvatar(targetAvatar)
      setOutgoingAvatar(null)
      setIsTransitioning(false)
    }, 200)

    return () => {
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current)
      }
    }
  }, [targetAvatar, currentAvatar])

  // Do not render on non-homepage pages or admin console
  if (!isHomepage) {
    return null
  }

  // Avoidance class mapping
  const avoidanceClass = {
    default: 'avatar-avoidance-default',
    'shift-up': 'avatar-avoidance-shift-up',
    'shift-left': 'avatar-avoidance-shift-left',
    'shift-up-left': 'avatar-avoidance-shift-up-left',
    hidden: 'avatar-avoidance-hidden'
  }[avoidanceState] || 'avatar-avoidance-default'

  // Per specification: The avatar must be HIDDEN throughout the hero section!
  // When leaving hero and entering the next section, it smoothly transitions in.
  const isHero = activeSection === 'hero'
  const activePlacementClass = isHero ? 'avatar-hero-hidden' : avoidanceClass

  return (
    <aside
      ref={containerRef}
      aria-hidden="true"
      role="presentation"
      style={{
        bottom: 'max(22px, env(safe-area-inset-bottom, 22px))',
        right: 'max(22px, env(safe-area-inset-right, 22px))'
      }}
      className={`fixed z-30 pointer-events-none select-none max-lg:!bottom-[76px] max-lg:!right-[14px] ${activePlacementClass}`}
    >
      {/* 
        Container proportions adhering strictly to specification:
        Desktop: ~135-148px height, 20-24px from edge
        Mobile: ~82-90px height, clearance above mobile nav bar
        Transparent background only: zero cards, borders, text, or widgets.
      */}
      <div className="relative w-[64px] sm:w-[72px] lg:w-[102px] xl:w-[106px] h-[82px] sm:h-[90px] lg:h-[138px] xl:h-[146px] flex items-end justify-center">
        
        {/* OUTGOING AVATAR (Smooth exit: opacity 1 -> 0, subtle translateY) */}
        {isTransitioning && outgoingAvatar && (
          <div
            key={`outgoing-${outgoingAvatar.src}`}
            className="absolute inset-0 flex items-end justify-center avatar-transition-exit will-change-transform"
          >
            <img
              src={outgoingAvatar.src}
              alt=""
              width={200}
              height={290}
              loading="eager"
              decoding="async"
              className="max-h-full max-w-full object-contain object-bottom drop-shadow-[0_6px_16px_rgba(17,19,24,0.08)] pointer-events-none"
            />
          </div>
        )}

        {/* ACTIVE AVATAR (Smooth enter: opacity 0 -> 1, followed by gentle float) */}
        <div
          key={`current-${isTransitioning ? targetAvatar.src : currentAvatar.src}`}
          className={`absolute inset-0 flex items-end justify-center will-change-transform ${
            isTransitioning ? 'avatar-transition-enter' : 'animate-avatar-float'
          }`}
        >
          <img
            src={isTransitioning ? targetAvatar.src : currentAvatar.src}
            alt={isTransitioning ? targetAvatar.alt : currentAvatar.alt}
            width={200}
            height={290}
            loading="eager"
            decoding="async"
            className="max-h-full max-w-full object-contain object-bottom drop-shadow-[0_6px_16px_rgba(17,19,24,0.08)] pointer-events-none"
          />
        </div>

      </div>
    </aside>
  )
}
