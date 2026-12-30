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
- **Visual direction:** Bold multi-tonal personal brand system (`Ink → Bone → Ink → Signal Lime → Ink → Bone → Ink` section rhythm) anchored by **THE DEAL LINE** (`2px` `#C5F82A` Signal Lime line ending in a `10px` lime `"signed"` dot) and tagline `"From first call to signed deal."`. Self-hosted fonts only; no cartoon avatars, no Three.js, no video, no lime text on light backgrounds.
- **Single Source of Truth (`src/styles/tokens.css` + `src/brand/brand.json`):**
  - Core surfaces: `--ink: #0B0C0E`, `--carbon: #16181C` (raised dark), `--bone: #F1EFEA`, `--paper: #FAF9F6` (raised light), `--graphite: #5E6168` (muted on light, `>= 5.4:1`), `--mist: #A3A7AF` (muted on dark, `>= 7.3:1`), `--line-dark: rgba(255,255,255,.08)`, `--line-light: rgba(11,12,14,.10)`.
  - Signature accent: `--lime: #C5F82A` (Signal Lime — fills, The Deal Line, highlights, cursor, focus rings on dark, key numbers on Ink; text ON lime is ALWAYS `#0B0C0E` Ink), `--lime-deep: #4D6B00` (links/accent text on Bone/Paper, `>= 5.0:1`). Every text pair verified `>= 4.5:1`.
- **Typography (100% self-hosted):**
  - Display (STRICTLY `>= 48px` headlines & hero scale ONLY): `Clash Display` (`400/500–600`, tracking `-0.03em`, word-spacing `0.08em`, line-height `0.94`, preloaded). Manifesto: `Clash Display 400`, `clamp(2rem, 3.6vw, 3.4rem)`, line-height `1.18`, `max-width: 22ch`.
  - Sub-48px headings (`20–47px`): `Geist Variable` (`600`, tracking `-0.01em`, normal word spacing — NEVER negative tracking below `48px`).
  - Italic accent (1–2 emphasis words in headlines & pull quotes only): `Instrument Serif` italic.
  - Body: `Geist Variable` (`17px`, line-height `1.6`). Minimum text size across mobile/desktop: `13px` (`--text-xs: 0.8125rem`).
  - Mono (labels, years, times, numerals): `Geist Mono Variable` (uppercase `13px`, tracking `0.08em`, `tabular-nums`).
- **Contact Config (`src/data/contact.ts`) & Channels:** Book call (`calendar.app.google/422ckwA6xtGJ52UX8`), WhatsApp (`wa.me/917503016766`), Call (`tel:+917503016766`), Email (`VivekDhoundiyal2901@gmail.com` + copy + Gmail compose), LinkedIn (`/in/vivekdhoundiyal`), plus downloadable vCard (`public/vivek-dhoundiyal.vcf`) and dedicated `/contact` page. Mobile sticky 4-button contact bar (after hero, hidden over footer contact block) + desktop bottom-right floating Contact dialog (`Esc`/focus-trap).
- **Verified Experience Ledger Rules:** No stage jargon (`Prospect`/`Discovery`/`Proposal`/`Won`) anywhere. No `"reduced CAC"`, `"high-value contracts"`, or `"VP & CXO closures"`. Founders ventures (`SettleMyCar 2018–2021`, `Dark Kitchen 2020–2023 [Sold]`, `Fixins 2017–2020`) match resume/main-archive facts strictly. Remote map covers `New York`, `London`, `Berlin`, `Dubai`, `Singapore` (never show `0h overlap`).
- **Logo & Assets (`src/brand/`):** Monogram `"VD"` (Ink `#0B0C0E` on `#C5F82A` rounded square, radius `10`), wordmark `"Vivek Dhoundiyal."` with lime end dot, and `/brand` brand kit page (`noindex`).
- **Motion & Progressive Visibility:** Lenis smooth scroll synced with GSAP `ScrollTrigger` (off under reduced motion & touch). Initial hidden states apply ONLY under `html.js`, paired with a `2s` safety reveal fallback. Reduced motion shows final states with no Lenis, preloader, pinning, marquee, or scrub.
