---
name: vivek-site
description: "Facts, positioning, voice, design tokens and rules for vivekdhoundiyal.online. Use for any change to this site."
---

# vivekdhoundiyal.online — Master Rules & Source of Truth

This skill overrides all other skills when working on `vivekdhoundiyal.online`.

## 0. Role and Hard Rules
- Work ONLY on branch `rebuild`. Never push to `main` or deploy to production without explicit user approval.
- 100% free stack: no paid services, APIs, fonts, images, or plugins. Free tiers of Cloudflare (Pages, D1, Turnstile, Web Analytics) are allowed.
- Never invent facts, numbers, clients, logos, testimonials, or quotes. Missing values use `[ADD: description]` (or `[MY STORY: description]` in blog drafts) and render nothing in production (`scripts/check-markers.mjs`).
- Homepage must NOT feature KreedOn or the 9M+ YouTube channel (keep those strictly on `/experience/` and `/work/`).

## 1. Goal, Audience, Positioning
- **Goal:** Founder-pitch personal site built to land a full-time international remote B2B sales / BD / partnerships role paid in USD from Delhi, India.
- **Identity & links:** Vivek Dhoundiyal, Delhi, India. Email `VivekDhoundiyal2901@gmail.com`, Phone/WhatsApp `+91 75030 16766`, Booking `https://calendar.app.google/422ckwA6xtGJ52UX8`, LinkedIn `linkedin.com/in/vivekdhoundiyal`, X `@Vivek_Dh_`, GitHub `VivekDhoundiyal`.

## 2. Architecture & Design System (`src/styles/tokens.css`)
- **Brand tokens:** `--ink: #0B0C0E`, `--carbon: #16181C`, `--bone: #F1EFEA`, `--paper: #FAF9F6`, `--graphite: #55585F`, `--mist: #A3A7AF`, `--accent: #C5F82A`, `--accent-rgb: 197, 248, 42`, `--accent-deep: #4D6B00`. Every accent style routes through CSS variables (`--accent`, `--accent-rgb`, `--accent-deep`) so the brand color can be swapped in one place.
- **Typography (self-hosted):**
  - `Clash Display` strictly `>= 48px` (`letter-spacing: -0.035em; word-spacing: 0.06em; line-height: 0.95`).
  - `Instrument Serif Italic` for 1–2 emphasis words per headline (`--accent` on dark surfaces, `--accent-deep` on light surfaces).
  - `Geist` (`17px/1.6` body, sub-heads `600`, ZERO negative tracking below `48px` so words never merge).
- **Buttons:** `54px` pill (`var(--accent)` primary with `#0B0C0E` ink text; `1.5px` outline secondary), `2px` hover lift, desktop-only magnetic primary CTAs.
- **Homepage Flow:** Hero (Ink) -> Intro Video (Bone, build-gated by `/media/intro.mp4`) -> Why Me 3 scenes (Ink) -> Founder Band (Accent) -> How I Sell 5 rules (Bone) -> Day One 5-step scrubbed timeline (Ink) -> Your Hours, Covered Canvas 2D globe + 46 cities + analog clocks (Carbon) -> Let's Talk + interactive `VIVEK` dot canvas + Footer bar (Ink).
- **Personal Links (`/for/<company-slug>?name=...&co=...`):** Served by Cloudflare Pages Function `functions/for/[slug].js` with `X-Robots-Tag: noindex, nofollow`, canonical kept on `https://vivekdhoundiyal.online/`, skips preloader, `textContent`-only sanitization (`30`/`40` char caps, `[a-zA-Z0-9 &.-]`), plus private noindex `/link/` generator with 3-line P.S.
- **Inner Experience Ledger (`/experience/`):** Newest first (`SuperSurge` including 9M+ channel -> plain `KreedOn` row -> `CollegeDunia` -> `Founder Ventures` (`SettleMyCar`, `Dark Kitchen · Sold`, `Fixins`)), Education + 3 verify certificates, Tools stack.
- **Motion & Progressive Visibility:** GSAP + ScrollTrigger, Lenis on desktop only, custom cursor hidden until first `pointermove` and never on touch, full `prefers-reduced-motion` final states, full content visibility with JS disabled.
