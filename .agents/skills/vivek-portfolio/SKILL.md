---
name: vivek-portfolio
description: Facts, voice, positioning and design tokens for Vivek Dhoundiyal's personal site. Use for ANY change to vivekdhoundiyal.online copy, sections, case studies or styling.
---

# Vivek portfolio rules

## Positioning (never drift from this)
- Goal of the site: get Vivek a full-time international remote role paid in USD, working from Delhi, India.
- Roles: Account Executive, Business Development, Partnerships Manager. Sectors: EOR/HR-tech, fintech, edtech, B2B SaaS.
- Reader: a US/EU/APAC hiring manager with 30 seconds. Every section must show role, proof, remote-readiness, or the CTA (book a call / email).

## Hard rules
- Never invent numbers, clients, logos, testimonials or results. If a value is missing, leave an `[ADD: …]` placeholder (which renders nothing in production build and highlights in dev) and list it at the end.
- Never show salary or compensation.
- Never label a paused project as live. Hiresway and NUVIO are paused.
- Resume is the source of truth for titles and dates:
  SuperSurge, Growth & Revenue Consultant, Oct 2024–Present · KreedOn, Media Sales Manager, Dec 2023–Oct 2024 · CollegeDunia, Senior Manager – Business Development, Apr 2023–Sep 2023 · Founder/Co-Founder Fixins, Dark Kitchen, SettleMyCar, Jul 2017–Feb 2023.
- No public admin links. Canonical domain: https://vivekdhoundiyal.online
- Company names shown as plain text until logo permission is confirmed.
- Working window in Delhi: Anytime (flexible overlap with UK/EU/US/APAC hours).
- Proof articles/teardowns created structurally remain draft/noindex until user-supplied prose is filled in.

## Voice
- Plain, confident English. Short sentences. Verbs first. Specific over impressive.
- Banned: "synergy", "leverage", "compounding", "zero-bloat", "high-conviction", "velocity", "ecosystem", "unlock", "world-class".
- Every claim pairs with proof (a number, a company or a link).

## Design tokens
- Light: bg #F8FAFC, card #FFFFFF, fg #0F172A, muted #475569, border #E2E8F0, primary #0F172A, accent #0369A1 (CTAs/links only), accent-soft #E0F2FE, success #15803D.
- Dark: bg #0B1120, card #111827, fg #F1F5F9, muted #94A3B8, border #1F2937, accent #38BDF8.
- Fonts: Outfit (headings, 600/700), Rubik (body, 400/500) via next/font/google. Icons: Lucide SVG only. No emoji icons, no purple/pink gradients, no cartoon avatars.
- Motion: fade-up 16px / 400ms / 60ms stagger, count-up once on enter, nothing loops, respect prefers-reduced-motion.
- Accessibility: >=4.5:1 contrast in both themes, visible 3px focus rings, skip-to-content link, >=44x44px touch targets, semantic HTML (one H1, ordered headings, `<main>`, `<nav>`, `<footer>`).
