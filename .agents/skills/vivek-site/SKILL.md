---
name: vivek-site
description: "Facts, positioning, voice, design tokens and rules for vivekdhoundiyal.online. Use for any change to this site."
---

# vivekdhoundiyal.online — Master Rules & Source of Truth

This skill overrides all other skills when working on `vivekdhoundiyal.online`.

## 0. Role and Hard Rules
- Work ONLY on branch `rebuild`. Never push to `main` or deploy to production without explicit user approval. Commit after every phase.
- 100% free stack: no paid services, APIs, fonts, images, or plugins. Free tiers of Cloudflare (Pages, D1, Turnstile, Web Analytics) are allowed.
- Never invent facts, numbers, clients, logos, testimonials, or quotes. Missing values MUST use `[ADD: description]` (or `[MY STORY: description]` for personal narratives in blog drafts/upgrades).
- Production build rule: any `[ADD: …]` or `[MY STORY: …]` marker renders NOTHING (hide that element in production) and any page still containing one stays `draft: true` / `noindex`. Maintain a build check script (`scripts/check-markers.mjs`) that lists all remaining markers.
- Use installed skills: `ui-ux-pro-max`, `frontend-design`, `gsap-*`, `seo-audit`, `ai-seo`, `schema`, `content-strategy`, `copywriting`, `web-design-guidelines`.

## 1. Goal, Audience, Positioning
- **Goal:** Get Vivek Dhoundiyal a full-time international remote role paid in USD while living in Delhi, India (remote-India, remote-worldwide, or India-based roles at global companies; startups or large companies).
- **Target roles:** Account Executive, Business Development / Partnerships Manager, Growth / Revenue roles.
- **Target sectors:** EOR/HR-tech, fintech, edtech, B2B SaaS, media/creator economy.
- **Two audiences:**
  1. Hiring managers / recruiters who give the site ~30 seconds — must immediately see: role, proof, remote-readiness, and one clear action (`Book a call` / `/hire/`).
  2. Search visitors finding the blog and free tools, building authority and organic traffic.

## 2. Verified Facts (Only Allowed Source; Resume PDF in Repo Is Reference)
- **Identity & links:** Vivek Dhoundiyal, Delhi, India. Email `VivekDhoundiyal2901@gmail.com`. Booking URL `https://calendar.app.google/422ckwA6xtGJ52UX8` (open in new tab with `rel="noopener"`). LinkedIn `linkedin.com/in/vivekdhoundiyal`, X `@Vivek_Dh_`, GitHub `VivekDhoundiyal`. Languages: English (professional), Hindi (native). Photo: `src/assets/vivek-portrait.png`, alt `"Vivek Dhoundiyal, B2B sales and partnerships professional based in Delhi"`.
- **Growth & Revenue Consultant, SuperSurge (Oct 2024–Present):** BD across brand and media partnerships; target-account research and outbound; prospecting to negotiation; proposals; relationships with brands, agencies, creators and senior marketing stakeholders; sponsorships for a 9M+ subscriber YouTube channel.
- **Media Sales Manager, KreedOn (Dec 2023–Oct 2024), full-time:** B2B sales of brand partnerships, sponsorships and media campaigns; 20+ sponsorship and marketing engagements; outbound pipeline; discovery, proposals, negotiation; repeat business.
- **Senior Manager – Business Development, CollegeDunia Web Pvt. Ltd. (Apr 2023–Sep 2023):** B2B sales to universities, coaching institutes and education businesses; full cycle to closure; discovery with VP- and CXO-level stakeholders; pricing negotiation. Deal values: `[ADD: CollegeDunia deal values in USD]`.
- **Founder / Co-Founder, Fixins, Dark Kitchen, SettleMyCar (Jul 2017–Feb 2023):** B2B distribution, food supply, automotive services; 100+ retailer distribution network; 50+ automotive service centers; 1,000+ customer transactions; pricing, payment terms, supplier agreements; reporting for sales, stock, receivables.
- **Education & Certificates:** B.Tech Mechanical Engineering, Manav Rachna International University, 2014–2018. Certificates: Google Project Management (Coursera, Aug 2026 — `https://coursera.org/verify/professional-cert/3QGWMKPNG7ZR`), Innovation Management (University of Leeds, FutureLearn — `https://www.futurelearn.com/certificates/qrf9auc`), Data Science 101 (IBM, Credly — `https://www.credly.com/badges/9f04e63a-1e2c-4c6e-997f-821d12350f1f/linked_in_profile`).
- **Tools:** Zoho CRM, Apollo, Lusha, LinkedIn Sales Navigator, Monday, ClickUp, Notion, Slack, Google Workspace, ChatGPT, Claude, Perplexity.
- **Paused projects:** Hiresway and NUVIO are PAUSED. Never call them live. Never show salary or compensation anywhere.
- **Resume PDF rule:** Keep ONLY `Vivek_Dhoundiyal_B2B_Sales_Resume.pdf` public. Keep `Vivek_Resume_PG.pdf` out of `/public`.

## 3. Voice and Design System
- **Voice:** Plain, confident English; short sentences; verb first; every claim paired with proof (number, company, or link).
- **Banned words:** `leverage`, `synergy`, `compounding`, `velocity`, `unlock`, `ecosystem`, `world-class`, `cutting-edge`, `high-conviction`, `zero-bloat`, `seamless`.
- **Visual direction:** "Magazine cover" editorial: bold, confident, light/dark (`#EFEDE8` bone ↔ `#0A0A0A` ink) rhythm, generous whitespace, asymmetric 12-column grid, full-width hairline rows and big numbers rather than boxed cards (cards reserved for the 3-tool grid). No orange/saffron, no glassmorphism, no cartoon avatars, no emoji icons (Lucide SVG only).
- **Tokens (CSS variables; Tailwind v4 theme):**
  - Light (default): `--bone: #EFEDE8`, `--paper: #F7F6F2`, `--ink: #0A0A0A`, `--graphite: #5C5C5C`, `--hairline: #D9D6CF`, `--cobalt: #1F3BFF`, `--cobalt-soft: #E8ECFF`, `--success: #0F766E`.
  - Dark: `--bone: #0A0A0A`, `--paper: #141416`, `--ink: #EFEDE8`, `--graphite: #A3A39E`, `--hairline: #262629`, `--cobalt: #7C8CFF`.
  - Ink dark sections (`bg-ink text-bone`) always use `--bone` text and `--cobalt-on-ink: #7C8CFF`. Verify EVERY text/background pair is >= 4.5:1 in both themes.
- **Typography (100% self-hosted in `public/fonts` + `@fontsource`, zero Google Fonts runtime requests):**
  - Display (500–700): `Clash Display` (preload 600 weight)
  - Accent italic (1–2 words in headlines & pull quotes): `Instrument Serif` italic
  - Body (`18px`, line-height `1.65`): `Satoshi`
  - Mono (tiny labels/years/times, max 1 use per section): `JetBrains Mono`
  - Hero masthead `clamp(2.55rem, 12.1vw, 11.4rem)`, section headlines `clamp(2.5rem, 7vw, 7rem)`, headings `letter-spacing: -0.03em`, `font-variant-numeric: tabular-nums` for stats.
- **Layout:** 12-column grid, max width `1280px`, section padding `120px` desktop / `72px` mobile, hairline dividers, full-width rows, subtle inline SVG film grain overlay at 4% opacity.
- **Motion & Progressive Visibility:** Lenis smooth scroll synced with GSAP `ScrollTrigger` (`prefers-reduced-motion` disables Lenis, preloader, pinning, scrub). Initial hidden states apply ONLY under `html.js`, paired with a 2s safety reveal fallback (`forceRevealFallback()`) so content is 100% visible with JS disabled or if JS delays. Custom ink cursor (`pointer: fine`), magnetic CTAs, session-first-visit preloader (`<= 1.2s`), and Astro View Transitions curtain wipe.
