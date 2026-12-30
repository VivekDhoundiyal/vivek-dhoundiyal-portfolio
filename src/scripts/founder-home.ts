import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { formatTimeInZone, IST_TIMEZONE } from '../lib/timezone';

gsap.registerPlugin(ScrollTrigger);

let delhiClockTimer: number | undefined;

export function initFounderHome() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktop = window.matchMedia('(min-width: 1024px)').matches;

  const updateHeroClock = () => {
    const el = document.getElementById('hero-delhi-time');
    if (el) el.textContent = formatTimeInZone(IST_TIMEZONE, new Date());
  };
  updateHeroClock();
  if (delhiClockTimer) window.clearInterval(delhiClockTimer);
  delhiClockTimer = window.setInterval(updateHeroClock, 60000);

  // Lazy intro video loader
  const playBtn = document.getElementById('intro-video-play');
  const posterEl = document.getElementById('intro-video-poster');
  const overlayEl = document.getElementById('intro-video-overlay');
  const videoEl = document.getElementById('intro-video-el') as HTMLVideoElement | null;
  if (playBtn && videoEl && !playBtn.dataset.bound) {
    playBtn.dataset.bound = '1';
    playBtn.addEventListener('click', () => {
      if (!videoEl.src) videoEl.src = '/media/intro.mp4';
      posterEl?.classList.add('hidden');
      overlayEl?.classList.add('hidden');
      videoEl.classList.remove('hidden');
      videoEl.play().catch(() => {});
    });
  }

  // Hero animations
  const hero = document.querySelector<HTMLElement>('[data-hero-stage]');
  const cutout = document.querySelector<HTMLElement>('[data-hero-cutout]');
  const heroLines = document.querySelectorAll<HTMLElement>('.hero-line-inner');
  const heroReveals = document.querySelectorAll<HTMLElement>('[data-hero-reveal]');

  if (reduced) {
    heroLines.forEach((el) => gsap.set(el, { yPercent: 0, opacity: 1 }));
    heroReveals.forEach((el) => gsap.set(el, { y: 0, opacity: 1 }));
    document.querySelectorAll<HTMLElement>('[data-founder-word]').forEach((w) => {
      w.style.opacity = '1';
    });
    const dayOneFill = document.getElementById('day-one-line-fill');
    if (dayOneFill) dayOneFill.style.transform = 'scaleX(1)';
    return;
  }

  if (hero) {
    const startHero = () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      if (cutout) {
        tl.fromTo(
          cutout,
          { y: 36, opacity: 0.25 },
          { y: 0, opacity: 1, duration: 0.72, clearProps: 'transform,opacity' },
          0
        );
      }
      tl.fromTo(
        heroLines,
        { yPercent: 105 },
        { yPercent: 0, duration: 0.72, stagger: 0.08, clearProps: 'transform' },
        0.08
      );
      tl.fromTo(
        heroReveals,
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.07, clearProps: 'transform,opacity' },
        0.24
      );
    };

    const preloader = document.getElementById('site-preloader');
    if (!preloader || document.documentElement.classList.contains('preloader-skip')) {
      startHero();
    } else {
      window.addEventListener('vd:preloader-done', startHero, { once: true });
    }

    if (isDesktop && cutout) {
      const rowL = hero.querySelector<HTMLElement>('[data-parallax-row="left"]');
      const rowR = hero.querySelector<HTMLElement>('[data-parallax-row="right"]');
      const cxTo = gsap.quickTo(cutout, 'x', { duration: 0.5, ease: 'power2.out' });
      const cyTo = gsap.quickTo(cutout, 'y', { duration: 0.5, ease: 'power2.out' });
      const rxL = rowL ? gsap.quickTo(rowL, 'x', { duration: 0.6, ease: 'power2.out' }) : null;
      const rxR = rowR ? gsap.quickTo(rowR, 'x', { duration: 0.6, ease: 'power2.out' }) : null;

      hero.addEventListener(
        'mousemove',
        (ev) => {
          const rect = hero.getBoundingClientRect();
          const nx = (ev.clientX - rect.left) / rect.width - 0.5;
          const ny = (ev.clientY - rect.top) / rect.height - 0.5;
          cxTo(nx * 14);
          cyTo(ny * 8);
          rxL?.(-nx * 24);
          rxR?.(nx * 24);
        },
        { passive: true }
      );
    }
  }

  // Intro video scroll scale 0.86 -> 1 (when present)
  const videoStage = document.getElementById('intro-video-stage');
  if (videoStage && isDesktop) {
    gsap.fromTo(
      videoStage,
      { scale: 0.86 },
      {
        scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: videoStage,
          start: 'top 90%',
          end: 'center 55%',
          scrub: true,
        },
      }
    );
  }

  // Section 3: Why Me Stacking Cards -> previous card scales to 0.92 & dims as next slides over
  const stackCards = Array.from(document.querySelectorAll<HTMLElement>('[data-why-stack-card]'));
  stackCards.forEach((card, idx) => {
    // Card rises cleanly without trapping at opacity 0 (immediateRender: false + once: true)
    const proof = card.querySelector<HTMLElement>('[data-why-card]');
    if (proof) {
      gsap.from(proof, {
        y: 26,
        opacity: 0,
        duration: 0.58,
        ease: 'power2.out',
        immediateRender: false,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: card,
          start: 'top 88%',
          once: true,
        },
      });
    }

    const nextCard = stackCards[idx + 1];
    if (nextCard) {
      gsap.to(card, {
        scale: 0.92,
        opacity: 0.62,
        ease: 'none',
        scrollTrigger: {
          trigger: nextCard,
          start: 'top 85%',
          end: 'top 18%',
          scrub: true,
        },
      });
    }
  });

  // Section 4: Founder statement scroll-lit (Opal style: 20% -> 100% as you scroll through band)
  const founderBand = document.getElementById('founder-band');
  const founderWords = document.querySelectorAll<HTMLElement>('[data-founder-word]');
  if (founderBand && founderWords.length) {
    gsap.fromTo(
      founderWords,
      { opacity: 0.2 },
      {
        opacity: 1,
        stagger: 0.08,
        ease: 'none',
        scrollTrigger: {
          trigger: founderBand,
          start: 'top 82%',
          end: 'bottom 58%',
          scrub: true,
        },
      }
    );
  }

  // Section 5: How I sell rows (immediateRender: false + once: true per rule — never invisible on 390px or fast scroll!)
  document.querySelectorAll<HTMLElement>('[data-sell-row]').forEach((row) => {
    gsap.from(row, {
      y: 20,
      opacity: 0,
      duration: 0.48,
      ease: 'power2.out',
      immediateRender: false,
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: row,
        start: 'top 92%',
        once: true,
      },
    });
  });

  // Section 6: Day One horizontal track scrubbed fill line + per-step immediateRender:false entrance
  const dayOneSection = document.getElementById('day-one');
  const dayOneLineFill = document.getElementById('day-one-line-fill');
  if (dayOneSection && dayOneLineFill) {
    gsap.fromTo(
      dayOneLineFill,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: dayOneSection,
          start: 'top 76%',
          end: 'bottom 68%',
          scrub: true,
        },
      }
    );
  }

  document.querySelectorAll<HTMLElement>('[data-dayone-step]').forEach((step) => {
    gsap.from(step, {
      y: 20,
      opacity: 0,
      duration: 0.5,
      ease: 'power2.out',
      immediateRender: false,
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: step,
        start: 'top 92%',
        once: true,
      },
    });
  });
}
