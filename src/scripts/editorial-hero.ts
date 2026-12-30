import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let mm: gsap.MatchMedia | null = null;
const cleanups: Array<() => void> = [];

export function cleanupEditorialHero() {
  mm?.revert();
  mm = null;
  while (cleanups.length) {
    const fn = cleanups.pop();
    try {
      fn?.();
    } catch {}
  }
}

export function initEditorialHero() {
  cleanupEditorialHero();
  if (!document.documentElement.classList.contains('js')) return;

  const finePointer = window.matchMedia('(pointer: fine)').matches;

  // Hover slow-down on infinite background marquees
  document.querySelectorAll<HTMLElement>('[data-marquee-stage]').forEach((stage) => {
    if (stage.dataset.marqueeBound) return;
    stage.dataset.marqueeBound = '1';
    const setSpeed = (rate: number) => {
      stage.querySelectorAll<HTMLElement>('[data-marquee-track]').forEach((track) => {
        track.getAnimations().forEach((anim) => {
          try {
            anim.playbackRate = rate;
          } catch {}
        });
      });
    };
    const onEnter = () => setSpeed(0.32);
    const onLeave = () => setSpeed(1);
    stage.addEventListener('mouseenter', onEnter);
    stage.addEventListener('mouseleave', onLeave);
    cleanups.push(() => {
      stage.removeEventListener('mouseenter', onEnter);
      stage.removeEventListener('mouseleave', onLeave);
    });
  });

  mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: reduce)', () => {
    gsap.set('.hero-line-inner, [data-hero-reveal], [data-hero-cutout], [data-hero-deal-line]', {
      clearProps: 'all',
      opacity: 1,
    });
  });

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const heroLines = document.querySelectorAll('.hero-line-inner');
    const heroReveals = document.querySelectorAll('[data-hero-reveal]');
    const cutout = document.querySelector<HTMLElement>('[data-hero-cutout]');
    const dealLine = document.querySelector<HTMLElement>('[data-hero-deal-line]');
    const heroStage = document.querySelector<HTMLElement>('[data-hero-stage]');

    const playEntrance = () => {
      const tl = gsap.timeline();

      if (cutout) {
        tl.fromTo(
          cutout,
          { y: 40, opacity: 0.35 },
          { y: 0, opacity: 1, duration: 0.72, ease: 'power3.out', clearProps: 'transform,opacity' },
          0
        );
      }

      if (heroLines.length) {
        tl.fromTo(
          heroLines,
          { yPercent: 108 },
          {
            yPercent: 0,
            duration: 0.72,
            stagger: 0.08,
            ease: 'expo.out',
            clearProps: 'transform',
          },
          0.08
        );
      }

      if (heroReveals.length) {
        tl.fromTo(
          heroReveals,
          { y: 16 },
          {
            y: 0,
            duration: 0.5,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform',
          },
          0.2
        );
      }

      if (dealLine) {
        tl.fromTo(
          dealLine,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.65, ease: 'power3.out', clearProps: 'transform' },
          0.3
        );
      }
    };

    if (document.documentElement.classList.contains('preloader-skip')) {
      playEntrance();
    } else {
      const onDone = () => playEntrance();
      window.addEventListener('vd:preloader-done', onDone, { once: true });
      cleanups.push(() => window.removeEventListener('vd:preloader-done', onDone));
    }

    // Mouse parallax on desktop: portrait shifts 1.5%, marquees shift opposite
    if (finePointer && heroStage && cutout) {
      const rowLeft = document.querySelector<HTMLElement>('[data-parallax-row="left"]');
      const rowRight = document.querySelector<HTMLElement>('[data-parallax-row="right"]');

      const cutX = gsap.quickTo(cutout, 'x', { duration: 0.55, ease: 'power3.out' });
      const cutY = gsap.quickTo(cutout, 'y', { duration: 0.55, ease: 'power3.out' });
      const leftX = rowLeft ? gsap.quickTo(rowLeft, 'x', { duration: 0.7, ease: 'power3.out' }) : null;
      const rightX = rowRight ? gsap.quickTo(rowRight, 'x', { duration: 0.7, ease: 'power3.out' }) : null;

      const onMove = (e: MouseEvent) => {
        const rect = heroStage.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        cutX(nx * 20);
        cutY(ny * 10);
        leftX?.(-nx * 26);
        rightX?.(nx * 20);
      };

      const onLeave = () => {
        cutX(0);
        cutY(0);
        leftX?.(0);
        rightX?.(0);
      };

      heroStage.addEventListener('mousemove', onMove);
      heroStage.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        heroStage.removeEventListener('mousemove', onMove);
        heroStage.removeEventListener('mouseleave', onLeave);
      });
    }
  });
}
