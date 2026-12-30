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

  // Desktop-only continuous left-gutter Deal Line scrub + Manifesto per-word scrub
  sectionsMm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    // 1. Manifesto per-word lighting from Graphite 25% to Ink
    const manifesto = document.getElementById('manifesto');
    const words = gsap.utils.toArray<HTMLElement>('[data-manifesto-word]');
    if (manifesto && words.length) {
      gsap.set(words, { opacity: 0.25 });
      gsap.to(words, {
        opacity: 1,
        stagger: 0.04,
        ease: 'none',
        scrollTrigger: {
          trigger: manifesto,
          start: 'top 76%',
          end: 'bottom 58%',
          scrub: true,
        },
      });
    }

    // 2. Continuous Left-Gutter Deal Line spine scrubbed across document
    const flowRoot = document.getElementById('deal-line-flow-root');
    const flowLine = document.getElementById('deal-line-desktop-fill');
    if (flowRoot && flowLine) {
      gsap.fromTo(
        flowLine,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: flowRoot,
            start: 'top 75%',
            end: 'bottom 82%',
            scrub: 0.35,
          },
        }
      );
    }

    // 3. Light up Experience nodes as each row enters
    document.querySelectorAll<HTMLElement>('[data-exp-row]').forEach((row) => {
      const node = row.querySelector<HTMLElement>('[data-exp-gutter-node]');
      if (!node) return;
      ScrollTrigger.create({
        trigger: row,
        start: 'top 62%',
        onEnter: () => {
          node.style.backgroundColor = '#C5F82A';
          node.style.transform = 'scale(1.35)';
          node.style.borderColor = '#C5F82A';
        },
        onLeaveBack: () => {
          node.style.backgroundColor = '#16181C';
          node.style.transform = 'scale(1)';
          node.style.borderColor = 'rgba(255,255,255,0.35)';
        },
      });
    });
  });

  // Mobile (< 1024px): No pinning, simple reveal-on-enter (fade + 16px up, 450ms, stagger 60ms)
  sectionsMm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
    const words = gsap.utils.toArray<HTMLElement>('[data-manifesto-word]');
    if (words.length) {
      gsap.fromTo(
        words,
        { opacity: 0.25 },
        {
          opacity: 1,
          stagger: 0.03,
          ease: 'none',
          scrollTrigger: {
            trigger: '#manifesto',
            start: 'top 82%',
            end: 'bottom 64%',
            scrub: true,
          },
        }
      );
    }

    gsap.utils.toArray<HTMLElement>('[data-mobile-reveal]').forEach((el, idx) => {
      gsap.from(el, {
        y: 16,
        opacity: 0,
        duration: 0.45,
        delay: (idx % 3) * 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
      });
    });
  });

  // Section subtle background cross-fade transitions as bands enter viewport
  sectionsMm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.utils.toArray<HTMLElement>('[data-section-fade]').forEach((sec) => {
      gsap.fromTo(
        sec,
        { opacity: 0.92 },
        {
          opacity: 1,
          duration: 0.45,
          ease: 'power2.out',
          clearProps: 'opacity',
          scrollTrigger: {
            trigger: sec,
            start: 'top 88%',
            once: true,
          },
        }
      );
    });
  });

  // Experience single-open accessible accordion (first row open by default)
  const expToggles = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-exp-toggle]'));
  expToggles.forEach((btn) => {
    if (btn.dataset.expBound) return;
    btn.dataset.expBound = '1';
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('aria-controls');
      const targetPanel = targetId ? document.getElementById(targetId) : null;
      const isCurrentlyOpen = btn.getAttribute('aria-expanded') === 'true';

      // Close all rows first (single-open behavior)
      expToggles.forEach((other) => {
        const pid = other.getAttribute('aria-controls');
        const p = pid ? document.getElementById(pid) : null;
        const sign = other.querySelector('[data-exp-sign]');
        other.setAttribute('aria-expanded', 'false');
        p?.setAttribute('data-open', 'false');
        if (sign) sign.textContent = '+';
      });

      // Open clicked row if it wasn't already open
      if (!isCurrentlyOpen && targetPanel) {
        btn.setAttribute('aria-expanded', 'true');
        targetPanel.setAttribute('data-open', 'true');
        const sign = btn.querySelector('[data-exp-sign]');
        if (sign) sign.textContent = '−';
      }

      window.setTimeout(() => ScrollTrigger.refresh(), 320);
    });
  });

  // Desktop hover SVG displacement ripple on Experience rows (mobile stays tap-only)
  if (finePointer && !reduced) {
    document.querySelectorAll<HTMLElement>('[data-exp-row]').forEach((row) => {
      const disp = row.querySelector<SVGFEDisplacementMapElement>('[data-ripple-disp]');
      if (!disp || row.dataset.rippleBound) return;
      row.dataset.rippleBound = '1';

      const onEnter = () => gsap.to(disp, { attr: { scale: 14 }, duration: 0.35, ease: 'power2.out' });
      const onLeave = () => gsap.to(disp, { attr: { scale: 0 }, duration: 0.45, ease: 'power3.out' });

      row.addEventListener('mouseenter', onEnter);
      row.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        row.removeEventListener('mouseenter', onEnter);
        row.removeEventListener('mouseleave', onLeave);
      });
    });
  }

  // Signal Lime Numbers count-up once on enter (tabular)
  const numbersSection = document.getElementById('numbers');
  if (numbersSection && !reduced) {
    const numIo = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        numIo.disconnect();
        document.querySelectorAll<HTMLElement>('[data-countup]').forEach((el) => {
          const target = Number(el.dataset.target || '0');
          const suffix = el.dataset.suffix || '';
          const obj = { v: 0 };
          gsap.to(obj, {
            v: target,
            duration: 1.0,
            ease: 'power2.out',
            onUpdate: () => {
              el.textContent = `${Math.round(obj.v)}${suffix}`;
            },
          });
        });
      },
      { threshold: 0.2 }
    );
    numIo.observe(numbersSection);
    cleanups.push(() => numIo.disconnect());
  }

  // Remote-ready dotted map arcs draw in on enter (staggered)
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
          duration: 1.15,
          stagger: 0.14,
          ease: 'power2.out',
        });
      },
      { rootMargin: '160px 0px' }
    );
    io.observe(mapWrap);
    cleanups.push(() => io.disconnect());
  }

  // Writing floating OG image preview near cursor with subtle tilt (desktop hover only)
  if (finePointer && !reduced) {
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
          'pointer-events-none fixed top-0 left-0 z-50 hidden w-72 rounded-xl border border-[#0B0C0E]/20 shadow-2xl object-cover';
        writingSection.appendChild(writingPreview);
        return writingPreview;
      };
      let pxTo: gsap.QuickToFunc | null = null;
      let pyTo: gsap.QuickToFunc | null = null;
      let rotTo: gsap.QuickToFunc | null = null;

      document.querySelectorAll<HTMLElement>('[data-writing-row]').forEach((row) => {
        if (row.dataset.ogBound) return;
        row.dataset.ogBound = '1';
        let lastX = 0;

        row.addEventListener('mouseenter', (e) => {
          const src = row.dataset.ogSrc;
          if (!src) return;
          const img = ensurePreview();
          if (!pxTo) {
            pxTo = gsap.quickTo(img, 'x', { duration: 0.2, ease: 'power3.out' });
            pyTo = gsap.quickTo(img, 'y', { duration: 0.2, ease: 'power3.out' });
            rotTo = gsap.quickTo(img, 'rotation', { duration: 0.25, ease: 'power2.out' });
          }
          if (img.getAttribute('src') !== src) img.src = src;
          lastX = e.clientX;
          img.classList.remove('hidden');
        });

        row.addEventListener('mousemove', (e) => {
          const vx = Math.max(-6, Math.min(6, (e.clientX - lastX) * 0.35));
          lastX = e.clientX;
          pxTo?.(e.clientX + 26);
          pyTo?.(e.clientY - 76);
          rotTo?.(vx);
        });

        row.addEventListener('mouseleave', () => {
          rotTo?.(0);
          writingPreview?.classList.add('hidden');
        });
      });
    }

    // Tools 3 cards subtle 3D tilt-on-hover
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
          transformPerspective: 850,
          duration: 0.24,
          ease: 'power2.out',
        });
      });
      card.addEventListener('mouseleave', () => {
        gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.35, ease: 'power3.out' });
      });
    });
  }
}
