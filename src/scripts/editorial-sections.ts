import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

let sectionsMm: gsap.MatchMedia | null = null;
const cleanups: Array<() => void> = [];

export function cleanupEditorialSections() {
  sectionsMm?.revert();
  sectionsMm = null;
  while (cleanups.length) {
    const fn = cleanups.pop();
    try {
      fn?.();
    } catch {}
  }
}

export function initEditorialSections() {
  cleanupEditorialSections();
  if (!document.documentElement.classList.contains('js')) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  sectionsMm = gsap.matchMedia();

  // Desktop-only scroll choreography (disabled cleanly under reduced-motion & mobile)
  sectionsMm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    // 4. Selected Work: Pinned horizontal scroll across 4 chapters
    const workSection = document.querySelector<HTMLElement>('[data-work-horizontal]');
    const workTrack = document.querySelector<HTMLElement>('[data-work-track]');
    if (workSection && workTrack) {
      const getShift = () => Math.max(0, workTrack.scrollWidth - workSection.clientWidth);
      gsap.to(workTrack, {
        x: () => -getShift(),
        ease: 'none',
        scrollTrigger: {
          trigger: workSection,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          end: () => `+=${Math.max(getShift(), 900)}`,
        },
      });
    }

    // 5. What I Do: Sticky stacking panels subtle scale-down behind incoming panel
    const stackPanels = gsap.utils.toArray<HTMLElement>('[data-stack-panel]');
    stackPanels.forEach((panel, idx) => {
      if (idx === stackPanels.length - 1) return;
      const nextPanel = stackPanels[idx + 1];
      gsap.to(panel, {
        scale: 0.96,
        opacity: 0.92,
        ease: 'none',
        scrollTrigger: {
          trigger: nextPanel,
          start: 'top 72%',
          end: 'top 20%',
          scrub: true,
        },
      });
    });
  });

  // 6. Remote-ready dotted map arcs draw in on enter (lazy-triggered via IntersectionObserver)
  const mapWrap = document.querySelector('[data-remote-map-wrap]');
  const mapArcs = document.querySelectorAll('[data-map-arc]');
  if (mapWrap && mapArcs.length && !reduced) {
    gsap.set(mapArcs, { drawSVG: '0%' });
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        gsap.to(mapArcs, {
          drawSVG: '100%',
          duration: 1.1,
          stagger: 0.14,
          ease: 'power2.out',
        });
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(mapWrap);
    cleanups.push(() => io.disconnect());
  }

  // 7. Experience accordion rows + floating cursor result tag (desktop hover)
  document.querySelectorAll<HTMLButtonElement>('[data-exp-toggle]').forEach((btn) => {
    if (btn.dataset.expBound) return;
    btn.dataset.expBound = '1';
    btn.addEventListener('click', () => {
      const panelId = btn.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      panel?.classList.toggle('hidden', expanded);
      const sign = btn.querySelector('[data-exp-sign]');
      if (sign) sign.textContent = expanded ? '+' : '−';
      ScrollTrigger.refresh();
    });
  });

  if (finePointer && !reduced) {
    // Experience floating result tag
    const expFloat = document.getElementById('exp-floating-tag');
    if (expFloat) {
      const xTo = gsap.quickTo(expFloat, 'x', { duration: 0.16, ease: 'power3.out' });
      const yTo = gsap.quickTo(expFloat, 'y', { duration: 0.16, ease: 'power3.out' });
      document.querySelectorAll<HTMLElement>('[data-exp-row]').forEach((row) => {
        if (row.dataset.hoverBound) return;
        row.dataset.hoverBound = '1';
        row.addEventListener('mouseenter', () => {
          const text = row.dataset.expResult || '';
          expFloat.textContent = text;
          expFloat.classList.remove('hidden');
        });
        row.addEventListener('mousemove', (e) => {
          xTo(e.clientX + 18);
          yTo(e.clientY - 12);
        });
        row.addEventListener('mouseleave', () => {
          expFloat.classList.add('hidden');
        });
      });
    }

    // 8. Writing floating OG image preview near cursor (created lazily on hover)
    const writingSection = document.getElementById('writing');
    if (writingSection) {
      let writingPreview = document.getElementById('writing-hover-preview') as HTMLImageElement | null;
      const ensurePreview = () => {
        if (writingPreview) return writingPreview;
        writingPreview = document.createElement('img');
        writingPreview.id = 'writing-hover-preview';
        writingPreview.alt = '';
        writingPreview.setAttribute('aria-hidden', 'true');
        writingPreview.width = 320;
        writingPreview.height = 168;
        writingPreview.className =
          'pointer-events-none fixed top-0 left-0 z-50 hidden w-72 rounded-xl border border-hairline shadow-2xl object-cover';
        writingSection.appendChild(writingPreview);
        return writingPreview;
      };
      let pxTo: gsap.QuickToFunc | null = null;
      let pyTo: gsap.QuickToFunc | null = null;
      document.querySelectorAll<HTMLElement>('[data-writing-row]').forEach((row) => {
        if (row.dataset.ogBound) return;
        row.dataset.ogBound = '1';
        row.addEventListener('mouseenter', () => {
          const src = row.dataset.ogSrc;
          if (!src) return;
          const img = ensurePreview();
          if (!pxTo) {
            pxTo = gsap.quickTo(img, 'x', { duration: 0.2, ease: 'power3.out' });
            pyTo = gsap.quickTo(img, 'y', { duration: 0.2, ease: 'power3.out' });
          }
          if (img.getAttribute('src') !== src) img.src = src;
          img.classList.remove('hidden');
        });
        row.addEventListener('mousemove', (e) => {
          pxTo?.(e.clientX + 24);
          pyTo?.(e.clientY - 70);
        });
        row.addEventListener('mouseleave', () => {
          writingPreview?.classList.add('hidden');
        });
      });
    }

    // 9. Free Tools 3 cards subtle tilt-on-hover
    document.querySelectorAll<HTMLElement>('[data-tilt-card]').forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = '1';
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(card, {
          rotateY: nx * 5,
          rotateX: -ny * 5,
          transformPerspective: 800,
          duration: 0.25,
          ease: 'power2.out',
        });
      });
      card.addEventListener('mouseleave', () => {
        gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.35, ease: 'power3.out' });
      });
    });
  }
}
