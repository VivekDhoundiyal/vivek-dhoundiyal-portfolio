import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, Flip);

let mm: gsap.MatchMedia | null = null;
let dealFlowTl: gsap.core.Timeline | null = null;

export function cleanupHomeAnimations() {
  dealFlowTl?.kill();
  dealFlowTl = null;
  mm?.revert();
  mm = null;
  ScrollTrigger.getAll().forEach((t) => t.kill());
}

export function initHomeAnimations() {
  cleanupHomeAnimations();

  const root = document.documentElement;
  if (!root.classList.contains('js')) return;

  mm = gsap.matchMedia();

  // Reduced motion: ensure final visible state, no movement
  mm.add('(prefers-reduced-motion: reduce)', () => {
    gsap.set('[data-hero-item], [data-reveal]', { opacity: 1, y: 0, clearProps: 'transform' });
    gsap.set('[data-flow-line]', { drawSVG: '100%' });
  });

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // 1. Hero SplitText + chips/CTAs + DealFlow DrawSVG sequence
    const heroHeadline = document.querySelector('[data-hero-headline]') as HTMLElement | null;
    const heroItems = document.querySelectorAll('[data-hero-item]');

    const heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });

    if (heroHeadline) {
      const split = new SplitText(heroHeadline, { type: 'lines', mask: 'lines' });
      heroTl.from(split.lines, {
        yPercent: 105,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        clearProps: 'transform',
      });
    }

    if (heroItems.length) {
      heroTl.from(
        heroItems,
        {
          y: 16,
          opacity: 0,
          duration: 0.5,
          stagger: 0.06,
          clearProps: 'transform',
        },
        '-=0.45'
      );
    }

    // Signature Deal Flow SVG Draw
    const flowWrap = document.querySelector('[data-deal-flow-wrap]');
    const flowLines = document.querySelectorAll('[data-flow-line]');
    const flowDots = document.querySelectorAll('[data-flow-dot]');

    function buildDealFlowTimeline() {
      const tl = gsap.timeline();
      if (flowLines.length) {
        tl.fromTo(
          flowLines,
          { drawSVG: '0%' },
          { drawSVG: '100%', duration: 0.65, stagger: 0.16, ease: 'power2.out' }
        );
      }
      if (flowDots.length) {
        tl.fromTo(
          flowDots,
          { scale: 0, opacity: 0, transformOrigin: 'center center' },
          { scale: 1, opacity: 1, duration: 0.35, stagger: 0.15, ease: 'back.out(2)' },
          '-=0.45'
        );
      }
      return tl;
    }

    if (flowLines.length) {
      dealFlowTl = buildDealFlowTimeline();
      heroTl.add(dealFlowTl, '-=0.25');

      const replay = () => {
        dealFlowTl?.restart();
      };
      flowWrap?.addEventListener('mouseenter', replay);
      flowWrap?.addEventListener('focus', replay);
    }

    // 2. ScrollTrigger.batch for section cards & blocks
    const revealEls = gsap.utils.toArray<HTMLElement>('[data-reveal]');
    if (revealEls.length) {
      ScrollTrigger.batch(revealEls, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) => {
          gsap.from(batch, {
            y: 24,
            opacity: 0,
            duration: 0.6,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          });
        },
      });
    }

    // 3. Proof counters once on enter
    document.querySelectorAll<HTMLElement>('[data-counter]').forEach((el) => {
      const target = Number(el.dataset.counter || '0');
      const suffix = el.dataset.suffix || '';
      const counterObj = { val: 0 };

      ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        once: true,
        onEnter: () => {
          gsap.to(counterObj, {
            val: target,
            duration: 1.0,
            ease: 'power2.out',
            onUpdate: () => {
              el.textContent = `${Math.round(counterObj.val)}${suffix}`;
            },
            onComplete: () => {
              el.textContent = `${target}${suffix}`;
            },
          });
        },
      });
    });

    // 4. Experience mini-timeline vertical line scrub
    const timelinePath = document.querySelector<SVGGeometryElement>('[data-timeline-line]');
    const timelineTrigger = document.querySelector('[data-timeline-section]');
    if (timelinePath && timelineTrigger) {
      gsap.fromTo(
        timelinePath,
        { drawSVG: '0%' },
        {
          drawSVG: '100%',
          ease: 'none',
          scrollTrigger: {
            trigger: timelineTrigger,
            start: 'top 75%',
            end: 'bottom 70%',
            scrub: 0.6,
          },
        }
      );
    }

    // 5. Desktop pointer:fine card spotlight + main CTA subtle magnetic pull
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (finePointer) {
      document.querySelectorAll<HTMLElement>('[data-spotlight]').forEach((card) => {
        card.addEventListener('mousemove', (ev) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${ev.clientX - r.left}px`);
          card.style.setProperty('--my', `${ev.clientY - r.top}px`);
        });
      });

      const magBtn = document.querySelector<HTMLElement>('[data-magnetic-cta]');
      if (magBtn) {
        magBtn.addEventListener('mousemove', (ev) => {
          const r = magBtn.getBoundingClientRect();
          const dx = (ev.clientX - (r.left + r.width / 2)) * 0.14;
          const dy = (ev.clientY - (r.top + r.height / 2)) * 0.18;
          gsap.to(magBtn, { x: dx, y: dy, duration: 0.25, ease: 'power2.out' });
        });
        magBtn.addEventListener('mouseleave', () => {
          gsap.to(magBtn, { x: 0, y: 0, duration: 0.35, ease: 'power3.out' });
        });
      }
    }
  });

  // 6. Writing pillar filter with GSAP Flip
  const filterBtns = document.querySelectorAll<HTMLButtonElement>('[data-pillar-filter]');
  const postCards = Array.from(document.querySelectorAll<HTMLElement>('[data-post-card]'));
  if (filterBtns.length && postCards.length) {
    filterBtns.forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.pillarFilter || 'all';
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.setAttribute('aria-pressed', String(active));
          b.classList.toggle('bg-ink', active);
          b.classList.toggle('text-paper', active);
          b.classList.toggle('bg-surface', !active);
          b.classList.toggle('text-muted', !active);
        });

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const state = !reduced ? Flip.getState(postCards) : null;

        postCards.forEach((card) => {
          const match = chosen === 'all' || card.dataset.pillar === chosen;
          card.classList.toggle('hidden', !match);
        });

        if (state) {
          Flip.from(state, {
            duration: 0.35,
            ease: 'power2.out',
            stagger: 0.04,
            onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.25 }),
          });
        }
      });
    });
  }
}
