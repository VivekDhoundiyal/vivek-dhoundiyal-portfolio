import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { formatTimeInZone, IST_TIMEZONE } from '../lib/timezone';

gsap.registerPlugin(ScrollTrigger);

let delhiClockTimer: number | undefined;

export function initFounderHome() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktop = window.matchMedia('(min-width: 1024px)').matches;

  // Live Delhi hero pill clock
  const updateHeroClock = () => {
    const el = document.getElementById('hero-delhi-time');
    if (el) el.textContent = formatTimeInZone(IST_TIMEZONE, new Date());
  };
  updateHeroClock();
  if (delhiClockTimer) window.clearInterval(delhiClockTimer);
  delhiClockTimer = window.setInterval(updateHeroClock, 60000);

  // Intro video lazy click loader (when /media/intro.mp4 was included at build time)
  const playBtn = document.getElementById('intro-video-play');
  const posterEl = document.getElementById('intro-video-poster');
  const overlayEl = document.getElementById('intro-video-overlay');
  const videoEl = document.getElementById('intro-video-el') as HTMLVideoElement | null;
  if (playBtn && videoEl && !playBtn.dataset.bound) {
    playBtn.dataset.bound = '1';
    playBtn.addEventListener('click', () => {
      if (!videoEl.src) {
        videoEl.src = '/media/intro.mp4';
      }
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
    const dayOneFill = document.getElementById('day-one-line-fill');
    if (dayOneFill) dayOneFill.style.transform = 'scaleX(1)';
  } else if (hero) {
    const startHero = () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      if (cutout) {
        tl.fromTo(
          cutout,
          { y: 36, opacity: 0.15 },
          { y: 0, opacity: 1, duration: 0.72, clearProps: 'transform,opacity' },
          0
        );
      }
      tl.fromTo(
        heroLines,
        { yPercent: 105 },
        { yPercent: 0, duration: 0.7, stagger: 0.08, clearProps: 'transform' },
        0.1
      );
      tl.fromTo(
        heroReveals,
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.07, clearProps: 'transform,opacity' },
        0.26
      );
    };

    const preloader = document.getElementById('site-preloader');
    if (!preloader || document.documentElement.classList.contains('preloader-skip')) {
      startHero();
    } else {
      window.addEventListener('vd:preloader-done', startHero, { once: true });
    }

    // Subtle desktop parallax on Hero cutout & marquees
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

      hero.querySelectorAll<HTMLElement>('[data-marquee-track]').forEach((track) => {
        hero.addEventListener('mouseenter', () => {
          track.getAnimations().forEach((a) => {
            a.playbackRate = 0.4;
          });
        });
        hero.addEventListener('mouseleave', () => {
          track.getAnimations().forEach((a) => {
            a.playbackRate = 1;
          });
        });
      });
    }
  }

  if (reduced) return;

  // Section 2: Intro video scroll scale 0.86 -> 1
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

  // Section 3: Why Me fixed right-edge progress indicator & scene animations
  const whySection = document.getElementById('why-me');
  const whyIndicator = document.getElementById('why-me-progress');
  const whyDots = Array.from(document.querySelectorAll<HTMLElement>('[data-why-dot]'));
  const whyScenes = Array.from(document.querySelectorAll<HTMLElement>('[data-why-scene]'));

  if (whySection && whyIndicator && isDesktop) {
    ScrollTrigger.create({
      trigger: whySection,
      start: 'top 55%',
      end: 'bottom 45%',
      onEnter: () => {
        whyIndicator.style.opacity = '1';
      },
      onLeave: () => {
        whyIndicator.style.opacity = '0';
      },
      onEnterBack: () => {
        whyIndicator.style.opacity = '1';
      },
      onLeaveBack: () => {
        whyIndicator.style.opacity = '0';
      },
    });
  }

  whyScenes.forEach((scene, idx) => {
    const headline = scene.querySelector<HTMLElement>('[data-why-headline]');
    const card = scene.querySelector<HTMLElement>('[data-why-card]');

    const activateDot = () => {
      whyDots.forEach((d, dIdx) => {
        const active = dIdx === idx;
        d.style.height = active ? '2rem' : '1rem';
        d.style.backgroundColor = active ? 'var(--accent)' : 'rgba(255,255,255,0.25)';
      });
    };

    ScrollTrigger.create({
      trigger: scene,
      start: 'top 55%',
      end: 'bottom 45%',
      onEnter: activateDot,
      onEnterBack: activateDot,
    });

    if (headline) {
      gsap.from(headline, {
        y: 36,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: scene,
          start: 'top 80%',
          once: true,
        },
      });
    }

    if (card) {
      gsap.from(card, {
        y: 40,
        rotate: isDesktop ? 2.5 : 0,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: scene,
          start: 'top 80%',
          once: true,
        },
      });
    }
  });

  // Section 4: Founder band rises in
  const founderText = document.querySelector<HTMLElement>('[data-founder-band-text]');
  if (founderText) {
    gsap.from(founderText, {
      y: 42,
      opacity: 0,
      duration: 0.72,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: '#founder-band',
        start: 'top 82%',
        once: true,
      },
    });
  }

  // Section 5: How I sell rows slide in with stagger
  const sellRows = document.querySelectorAll<HTMLElement>('[data-sell-row]');
  if (sellRows.length) {
    gsap.from(sellRows, {
      y: 24,
      opacity: 0,
      duration: 0.52,
      stagger: 0.08,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: '#how-i-sell',
        start: 'top 76%',
        once: true,
      },
    });
  }

  // Section 6: Day One horizontal track scrubbed fill line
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
          start: 'top 72%',
          end: 'bottom 68%',
          scrub: true,
        },
      }
    );
  }
}
