import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let mm: gsap.MatchMedia | null = null;

export function cleanupEditorialHero() {
  mm?.revert();
  mm = null;
}

export function initEditorialHero() {
  cleanupEditorialHero();
  if (!document.documentElement.classList.contains('js')) return;

  mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: reduce)', () => {
    gsap.set('.hero-line-inner, [data-hero-reveal], [data-manifesto-word]', {
      clearProps: 'all',
      opacity: 1,
    });
  });

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // 1. Hero Masthead Mask Rise (keeps cutout always opacity:1 for crisp LCP!)
    const heroLines = document.querySelectorAll('.hero-line-inner');
    const heroReveals = document.querySelectorAll('[data-hero-reveal]');

    const tl = gsap.timeline({
      delay: document.documentElement.classList.contains('preloader-skip') ? 0.05 : 0.75,
    });

    if (heroLines.length) {
      tl.from(heroLines, {
        yPercent: 105,
        duration: 0.72,
        stagger: 0.1,
        ease: 'expo.out',
        clearProps: 'transform',
      });
    }

    if (heroReveals.length) {
      tl.from(
        heroReveals,
        {
          y: 18,
          opacity: 0,
          duration: 0.45,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        '-=0.45'
      );
    }

    // 2. Hero Scroll Scrub: masthead words drift slightly horizontally + cutout scales 1 -> 1.08
    const heroSection = document.querySelector('[data-hero-stage]');
    const firstName = document.querySelector('[data-masthead-first]');
    const lastName = document.querySelector('[data-masthead-last]');
    const cutout = document.querySelector('[data-hero-cutout]');

    if (heroSection && firstName && lastName) {
      gsap.to(firstName, {
        xPercent: -4,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
      gsap.to(lastName, {
        xPercent: 4,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }

    if (heroSection && cutout) {
      gsap.fromTo(
        cutout,
        { scale: 1 },
        {
          scale: 1.08,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSection,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }

    // 3. Manifesto word fill (graphite -> ink as you scroll, never invisible!)
    const manifestoWrap = document.querySelector('[data-manifesto-stage]');
    const words = gsap.utils.toArray<HTMLElement>('[data-manifesto-word]');
    if (manifestoWrap && words.length) {
      gsap.fromTo(
        words,
        { color: 'var(--graphite)' },
        {
          color: 'var(--ink)',
          stagger: 0.04,
          ease: 'none',
          scrollTrigger: {
            trigger: manifestoWrap,
            start: 'top 78%',
            end: 'bottom 58%',
            scrub: true,
          },
        }
      );
    }

    // 4. Numbers count-up once on enter
    document.querySelectorAll<HTMLElement>('[data-count-to]').forEach((el) => {
      const target = Number(el.dataset.countTo || '0');
      const suffix = el.dataset.countSuffix || '';
      const counter = { val: 0 };

      ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        once: true,
        onEnter: () => {
          gsap.to(counter, {
            val: target,
            duration: 1.05,
            ease: 'power2.out',
            onUpdate: () => {
              el.textContent = `${Math.round(counter.val)}${suffix}`;
            },
            onComplete: () => {
              el.textContent = `${target}${suffix}`;
            },
          });
        },
      });
    });
  });
}
