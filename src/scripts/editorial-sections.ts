import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

let sectionsMm: gsap.MatchMedia | null = null;
const cleanups: Array<() => void> = [];

export function cleanupEditorialSections() {
  sectionsMm?.revert();
  sectionsMm = null;
  const stage = document.querySelector<HTMLElement>('[data-chapters-stage]');
  stage?.classList.remove('is-pinned-ready');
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

  // Desktop-only scroll choreography (>= 1024px & motion allowed)
  sectionsMm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    // 2. Manifesto: per-word Scrub lighting up Graphite 25% -> Ink (#0B0C0E)
    const manifesto = document.getElementById('manifesto');
    const words = gsap.utils.toArray<HTMLElement>('[data-manifesto-word]');
    if (manifesto && words.length) {
      gsap.set(words, { opacity: 0.24 });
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

    // 3. Chapters: Pinned Film-Reel (01 -> 04) + Left Vertical Deal Line Spine + Checkmark Draw
    const stage = document.querySelector<HTMLElement>('[data-chapters-stage]');
    const slides = gsap.utils.toArray<HTMLElement>('[data-chapter-slide]');
    const spineNodes = gsap.utils.toArray<HTMLElement>('[data-spine-node]');
    const spineFill = document.querySelector<HTMLElement>('[data-spine-fill]');
    const wonCheck = document.querySelector<SVGPathElement>('[data-won-check]');

    if (stage && slides.length >= 4) {
      stage.classList.add('is-pinned-ready');

      slides.forEach((s, idx) => {
        gsap.set(s, {
          clipPath: idx === 0 ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)',
          zIndex: idx + 1,
        });
      });

      if (wonCheck) {
        gsap.set(wonCheck, { drawSVG: '0%' });
      }

      const activateNode = (activeIdx: number) => {
        spineNodes.forEach((node, idx) => {
          const dot = node.querySelector<HTMLElement>('[data-node-dot]');
          const label = node.querySelector<HTMLElement>('[data-node-label]');
          const active = idx === activeIdx;
          const passed = idx <= activeIdx;
          if (dot) {
            dot.style.backgroundColor = passed ? '#C5F82A' : '#16181C';
            dot.style.borderColor = passed ? '#C5F82A' : 'rgba(255,255,255,0.28)';
            dot.style.transform = active ? 'scale(1.35)' : 'scale(1)';
          }
          if (label) {
            label.style.color = active ? '#C5F82A' : passed ? '#F1EFEA' : '#A3A7AF';
          }
        });
      };

      activateNode(0);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          end: () => `+=${slides.length * 760}`,
          onUpdate: (self) => {
            const p = self.progress;
            const active = Math.min(3, Math.floor(p * 4));
            activateNode(active);
            if (spineFill) {
              spineFill.style.transform = `scaleY(${Math.max(0.08, p)})`;
            }
          },
        },
      });

      // Step swaps 01 -> 02 -> 03 -> 04 with clip-path reveals
      for (let i = 1; i < slides.length; i++) {
        tl.to(
          slides[i],
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1,
            ease: 'power2.inOut',
          },
          (i - 1) * 1.15 + 0.15
        );
      }

      if (wonCheck) {
        tl.to(
          wonCheck,
          { drawSVG: '100%', duration: 0.45, ease: 'power2.out' },
          (slides.length - 1) * 1.15
        );
      }
    }
  });

  // Mobile vertical chapter reveals (< 1024px) & Manifesto gentle enter
  sectionsMm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
    const words = gsap.utils.toArray<HTMLElement>('[data-manifesto-word]');
    if (words.length) {
      gsap.fromTo(
        words,
        { opacity: 0.3 },
        {
          opacity: 1,
          stagger: 0.03,
          ease: 'none',
          scrollTrigger: {
            trigger: '#manifesto',
            start: 'top 82%',
            end: 'bottom 65%',
            scrub: true,
          },
        }
      );
    }

    gsap.utils.toArray<HTMLElement>('[data-chapter-slide]').forEach((slide) => {
      gsap.from(slide, {
        y: 26,
        opacity: 0.35,
        duration: 0.55,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: slide,
          start: 'top 88%',
          once: true,
        },
      });
    });
  });

  // SVG feDisplacementMap turbulence ripple on Chapter artwork hover
  if (finePointer && !reduced) {
    document.querySelectorAll<SVGSVGElement>('[data-chapter-art]').forEach((svg) => {
      if (svg.dataset.rippleBound) return;
      svg.dataset.rippleBound = '1';
      const disp = svg.querySelector<SVGFEDisplacementMapElement>('[data-ripple-disp]');
      const host = svg.closest<HTMLElement>('[data-chapter-slide]') || svg;
      if (!disp) return;

      const onEnter = () => {
        gsap.to(disp, { attr: { scale: 14 }, duration: 0.35, ease: 'power2.out' });
      };
      const onLeave = () => {
        gsap.to(disp, { attr: { scale: 0 }, duration: 0.45, ease: 'power3.out' });
      };

      host.addEventListener('mouseenter', onEnter);
      host.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        host.removeEventListener('mouseenter', onEnter);
        host.removeEventListener('mouseleave', onLeave);
      });
    });
  }

  // 4. Signal Lime Numbers count-up once on enter (tabular)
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
            duration: 1.05,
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

  // 5. Remote-ready dotted map arcs draw in on enter (staggered)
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
      { rootMargin: '140px 0px' }
    );
    io.observe(mapWrap);
    cleanups.push(() => io.disconnect());
  }

  // 6. Writing floating OG image preview near cursor with subtle tilt (lazy-created img)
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

    // 7. Tools 3 cards subtle 3D tilt-on-hover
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
