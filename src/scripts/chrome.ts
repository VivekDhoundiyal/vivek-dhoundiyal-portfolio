import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { formatTimeInZone, IST_TIMEZONE } from '../lib/timezone';

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;
let tickerFn: ((time: number) => void) | null = null;
let istClockInterval: number | undefined;
let safetyTimer: number | undefined;
let scrollNavCleanup: (() => void) | null = null;
let mobileBarCleanup: (() => void) | null = null;

export function forceRevealFallback() {
  document
    .querySelectorAll<HTMLElement>(
      '[data-reveal], [data-hero-reveal], .hero-line-inner, .word-reveal-inner, [data-why-card], [data-why-headline], [data-sell-row], [data-founder-word]'
    )
    .forEach((el) => {
      el.style.opacity = '1';
      if (el.style.transform && el.style.transform !== 'none') {
        el.style.transform = 'none';
      }
    });
}

function initLenis() {
  if (lenisInstance) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch =
    window.matchMedia('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0;
  if (reduced || touch) return;

  lenisInstance = new Lenis({
    duration: 1.0,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });

  lenisInstance.on('scroll', ScrollTrigger.update);

  tickerFn = (time: number) => {
    lenisInstance?.raf(time * 1000);
  };
  gsap.ticker.add(tickerFn);
  gsap.ticker.lagSmoothing(0);
}

function destroyLenis() {
  if (tickerFn) {
    gsap.ticker.remove(tickerFn);
    tickerFn = null;
  }
  lenisInstance?.destroy();
  lenisInstance = null;
}

function runPreloader() {
  const preloader = document.getElementById('site-preloader');
  if (!preloader) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isHome = window.location.pathname === '/' || window.location.pathname === '';

  let alreadyDone = false;
  try {
    alreadyDone = sessionStorage.getItem('vd-preloader-done') === '1';
  } catch {}

  if (
    !isHome ||
    reduced ||
    alreadyDone ||
    window.location.pathname.startsWith('/for/') ||
    document.documentElement.classList.contains('preloader-skip')
  ) {
    preloader.remove();
    return;
  }

  const odoTens = preloader.querySelector<HTMLElement>('[data-odo-tens]');
  const odoOnes = preloader.querySelector<HTMLElement>('[data-odo-ones]');
  const topPanel = preloader.querySelector<HTMLElement>('[data-preloader-top]');
  const bottomPanel = preloader.querySelector<HTMLElement>('[data-preloader-bottom]');
  const seam = preloader.querySelector<HTMLElement>('[data-preloader-seam]');
  const stage = preloader.querySelector<HTMLElement>('[data-preloader-stage]');
  const dots = preloader.querySelectorAll<SVGCircleElement>('[data-vd-dot]');

  dots.forEach((dot) => {
    const dx = Number(dot.dataset.dx || 0);
    const dy = Number(dot.dataset.dy || 0);
    gsap.set(dot, { x: dx, y: dy, scale: 0.45, opacity: 0.25, transformOrigin: 'center' });
  });

  let dismissed = false;

  const splitOpen = () => {
    if (dismissed) return;
    dismissed = true;
    try {
      sessionStorage.setItem('vd-preloader-done', '1');
    } catch {}
    document.documentElement.classList.add('preloader-skip');
    window.dispatchEvent(new CustomEvent('vd:preloader-done'));

    const splitTl = gsap.timeline({ onComplete: () => preloader.remove() });
    if (stage) splitTl.to(stage, { opacity: 0, duration: 0.16, ease: 'power2.out' }, 0);
    if (seam) splitTl.to(seam, { scaleX: 1, duration: 0.22, ease: 'power2.out' }, 0);
    if (topPanel && bottomPanel) {
      splitTl.to(topPanel, { yPercent: -100, duration: 0.46, ease: 'power4.inOut' }, 0.12);
      splitTl.to(bottomPanel, { yPercent: 100, duration: 0.46, ease: 'power4.inOut' }, 0.12);
      if (seam) splitTl.to(seam, { opacity: 0, duration: 0.16 }, 0.3);
    } else {
      splitTl.to(preloader, { yPercent: -100, duration: 0.44, ease: 'power4.inOut' });
    }
  };

  preloader.addEventListener('click', splitOpen, { once: true });
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' || e.key === ' ') splitOpen();
    },
    { once: true }
  );

  // Rolling digits 00 -> 100 in 0.9s + dot-matrix assembly
  const prepTl = gsap.timeline({ onComplete: splitOpen });
  prepTl.to(
    dots,
    {
      x: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      duration: 0.55,
      stagger: 0.012,
      ease: 'back.out(1.4)',
    },
    0
  );
  if (odoTens) {
    prepTl.to(
      odoTens,
      {
        y: `${-10 * 1.05}em`,
        duration: 0.9,
        ease: 'power2.inOut',
      },
      0
    );
  }
  if (odoOnes) {
    prepTl.to(
      odoOnes,
      {
        y: `${-20 * 1.05}em`,
        duration: 0.9,
        ease: 'power2.inOut',
      },
      0
    );
  }
}

function initFloatingNavVisibility() {
  scrollNavCleanup?.();
  const wrap = document.getElementById('floating-nav-wrap');
  if (!wrap) return;

  let lastY = window.scrollY;
  let hidden = false;

  const onScroll = () => {
    const y = window.scrollY;
    const overlay = document.getElementById('editorial-menu-overlay');
    const menuOpen = overlay && !overlay.classList.contains('hidden');
    if (menuOpen || y < 80) {
      if (hidden) {
        wrap.style.transform = 'translateY(0)';
        hidden = false;
      }
      lastY = y;
      return;
    }

    if (y > lastY + 10 && !hidden) {
      wrap.style.transform = 'translateY(-140%)';
      hidden = true;
    } else if (y < lastY - 8 && hidden) {
      wrap.style.transform = 'translateY(0)';
      hidden = false;
    }
    lastY = y;
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  scrollNavCleanup = () => window.removeEventListener('scroll', onScroll);
}

function initCustomCursor() {
  if (!document.documentElement.classList.contains('has-custom-cursor')) return;
  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  const label = document.getElementById('cursor-label');
  if (!dot || !ring || dot.dataset.bound) return;
  dot.dataset.bound = '1';

  const dotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3.out' });
  const dotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3.out' });
  const ringX = gsap.quickTo(ring, 'x', { duration: 0.24, ease: 'power3.out' });
  const ringY = gsap.quickTo(ring, 'y', { duration: 0.24, ease: 'power3.out' });

  const hideCursor = () => {
    dot.classList.remove('is-active');
    ring.classList.remove('is-active');
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') {
        hideCursor();
        return;
      }
      dot.classList.add('is-active');
      ring.classList.add('is-active');
      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);

      const target = e.target as HTMLElement | null;
      const isNativeInput = Boolean(
        target?.closest('input, textarea, select, [contenteditable="true"]')
      );
      dot.classList.toggle('is-hidden', isNativeInput);
      ring.classList.toggle('is-hidden', isNativeInput);

      const cursorBadgeEl = target?.closest<HTMLElement>('[data-cursor]');
      const badgeMode = cursorBadgeEl?.dataset.cursor;
      const interactiveEl = target?.closest('a, button, summary, [role="button"]');

      if ((badgeMode === 'view' || badgeMode === 'drag') && !isNativeInput) {
        ring.classList.add('is-badge');
        ring.classList.remove('is-hover');
        if (label) {
          label.textContent = badgeMode === 'drag' ? 'Drag' : 'View';
          label.classList.remove('hidden');
        }
      } else if (interactiveEl && !isNativeInput) {
        ring.classList.add('is-hover');
        ring.classList.remove('is-badge');
        label?.classList.add('hidden');
      } else {
        ring.classList.remove('is-hover', 'is-badge');
        label?.classList.add('hidden');
      }
    },
    { passive: true }
  );

  document.addEventListener('mouseleave', hideCursor);
  window.addEventListener('blur', hideCursor);
}

function initMobileBottomContactBar() {
  mobileBarCleanup?.();
  const bar = document.getElementById('mobile-contact-bar');
  const desktopToggle = document.getElementById('desktop-contact-toggle');
  if (!bar && !desktopToggle) return;

  const hero = document.querySelector('[data-hero-stage]');
  const footerContact = document.querySelector('[data-footer-contact-block]');

  let heroVisible = Boolean(hero);
  let footerVisible = false;

  const sync = () => {
    const show = !heroVisible && !footerVisible;
    if (bar) {
      bar.classList.toggle('translate-y-full', !show);
      bar.classList.toggle('translate-y-0', show);
    }
    if (desktopToggle) {
      desktopToggle.classList.toggle('opacity-0', !show);
      desktopToggle.classList.toggle('pointer-events-none', !show);
      desktopToggle.classList.toggle('translate-y-3', !show);
    }
  };

  sync();

  const ioHero = hero
    ? new IntersectionObserver(
        (entries) => {
          heroVisible = entries.some((e) => e.isIntersecting);
          sync();
        },
        { threshold: 0.15 }
      )
    : null;
  if (ioHero && hero) ioHero.observe(hero);

  const ioFooter = footerContact
    ? new IntersectionObserver(
        (entries) => {
          footerVisible = entries.some((e) => e.isIntersecting);
          sync();
        },
        { threshold: 0.05 }
      )
    : null;
  if (ioFooter && footerContact) ioFooter.observe(footerContact);

  mobileBarCleanup = () => {
    ioHero?.disconnect();
    ioFooter?.disconnect();
  };
}

function initDesktopFloatingContact() {
  const toggle = document.getElementById('desktop-contact-toggle');
  const panel = document.getElementById('desktop-contact-panel');
  const closeBtn = document.getElementById('desktop-contact-close');
  if (!toggle || !panel || toggle.dataset.bound) return;
  toggle.dataset.bound = '1';

  const setOpen = (open: boolean) => {
    panel.classList.toggle('hidden', !open);
    toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      closeBtn?.focus();
    } else {
      toggle.focus();
    }
  };

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  closeBtn?.addEventListener('click', () => setOpen(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      e.preventDefault();
      setOpen(false);
    }
  });

  panel.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const focusables = Array.from(
      panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  document.addEventListener('click', (e) => {
    if (toggle.getAttribute('aria-expanded') !== 'true') return;
    const t = e.target as Node;
    if (!panel.contains(t) && !toggle.contains(t)) {
      panel.classList.add('hidden');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

function updateLiveIstClocks() {
  const istTime = formatTimeInZone(IST_TIMEZONE, new Date());
  document.querySelectorAll('[data-menu-ist-time], [data-footer-ist-time]').forEach((el) => {
    el.textContent = `Delhi, India · ${istTime} IST (UTC+5:30)`;
  });
}

function initMenuAndDialogs() {
  const menuOpen = document.getElementById('editorial-menu-open');
  const menuClose = document.getElementById('editorial-menu-close');
  const menuOverlay = document.getElementById('editorial-menu-overlay');
  const searchTrigger = document.getElementById('search-trigger');
  const searchDialog = document.getElementById('search-dialog') as HTMLDialogElement | null;
  const searchClose = document.getElementById('search-close');
  const searchInput = document.getElementById('site-search-input') as HTMLInputElement | null;

  function setMenuOpen(open: boolean) {
    if (!menuOverlay || !menuOpen) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const links = menuOverlay.querySelectorAll('[data-menu-reveal]');

    if (open) {
      menuOverlay.classList.remove('hidden');
      menuOverlay.classList.add('flex');
      menuOpen.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      lenisInstance?.stop();
      if (!reduced) {
        gsap.fromTo(menuOverlay, { opacity: 0 }, { opacity: 1, duration: 0.24, ease: 'power2.out' });
        gsap.fromTo(
          links,
          { yPercent: 100, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.44,
            stagger: 0.05,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }
      menuClose?.focus();
    } else {
      menuOverlay.classList.add('hidden');
      menuOverlay.classList.remove('flex');
      menuOpen.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      lenisInstance?.start();
      menuOpen.focus();
    }
  }

  if (menuOpen && !menuOpen.dataset.bound) {
    menuOpen.dataset.bound = '1';
    menuOpen.addEventListener('click', () => setMenuOpen(true));
  }
  if (menuClose && !menuClose.dataset.bound) {
    menuClose.dataset.bound = '1';
    menuClose.addEventListener('click', () => setMenuOpen(false));
  }
  menuOverlay?.querySelectorAll('[data-menu-link]').forEach((el) => {
    const link = el as HTMLElement;
    if (!link.dataset.bound) {
      link.dataset.bound = '1';
      link.addEventListener('click', () => {
        menuOverlay.classList.add('hidden');
        menuOverlay.classList.remove('flex');
        menuOpen?.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        lenisInstance?.start();
      });
    }
  });

  if (menuOverlay && !menuOverlay.dataset.trapBound) {
    menuOverlay.dataset.trapBound = '1';
    menuOverlay.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const focusables = Array.from(
        menuOverlay.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  const openSearch = () => {
    if (!searchDialog) return;
    if (!searchDialog.open) searchDialog.showModal();
    setTimeout(() => searchInput?.focus(), 10);
    window.dispatchEvent(new CustomEvent('vd:search-open'));
  };

  if (searchTrigger && !searchTrigger.dataset.bound) {
    searchTrigger.dataset.bound = '1';
    searchTrigger.addEventListener('click', openSearch);
  }
  if (searchClose && !searchClose.dataset.bound) {
    searchClose.dataset.bound = '1';
    searchClose.addEventListener('click', () => searchDialog?.close());
  }
  if (searchDialog && !searchDialog.dataset.bound) {
    searchDialog.dataset.bound = '1';
    searchDialog.addEventListener('click', (e) => {
      if (e.target === searchDialog) searchDialog.close();
    });
  }

  if (!document.documentElement.dataset.keysBound) {
    document.documentElement.dataset.keysBound = '1';
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const dlg = document.getElementById('search-dialog') as HTMLDialogElement | null;
        if (dlg?.open) dlg.close();
        else openSearch();
      } else if (e.key === 'Escape') {
        const overlay = document.getElementById('editorial-menu-overlay');
        if (overlay && !overlay.classList.contains('hidden')) {
          setMenuOpen(false);
        }
      }
    });
  }
}

function bindEmailCopy() {
  document.querySelectorAll<HTMLButtonElement>('[data-copy-email]').forEach((btn) => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', async () => {
      const email = btn.dataset.copyEmail || '';
      try {
        await navigator.clipboard.writeText(email);
      } catch {}
      const copyIcon = btn.querySelector('[data-copy-icon]');
      const checkIcon = btn.querySelector('[data-check-icon]');
      const label = btn.querySelector('[data-copy-label]');
      const toast = document.getElementById('copy-toast');
      copyIcon?.classList.add('hidden');
      checkIcon?.classList.remove('hidden');
      if (label) label.textContent = 'Copied';
      if (toast) {
        toast.textContent = 'Email copied to clipboard';
        toast.classList.remove('hidden');
      }
      window.setTimeout(() => {
        copyIcon?.classList.remove('hidden');
        checkIcon?.classList.add('hidden');
        if (label) label.textContent = 'Copy';
        toast?.classList.add('hidden');
      }, 2200);
    });
  });
}

function bindMagneticCtas() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer: fine)').matches;
  if (reduced || !fine) return;

  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    if (el.dataset.magBound) return;
    el.dataset.magBound = '1';
    el.addEventListener('mousemove', (ev) => {
      const r = el.getBoundingClientRect();
      const dx = (ev.clientX - (r.left + r.width / 2)) * 0.2;
      const dy = (ev.clientY - (r.top + r.height / 2)) * 0.2;
      gsap.to(el, { x: dx, y: dy, duration: 0.28, ease: 'power2.out' });
    });
    el.addEventListener('mouseleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.4, ease: 'power3.out' });
    });
  });
}

let lastClickX = 0;
let lastClickY = 0;

function bindObysGridTransition() {
  if (document.documentElement.dataset.curtainBound) return;
  document.documentElement.dataset.curtainBound = '1';

  window.addEventListener(
    'pointerdown',
    (e) => {
      lastClickX = e.clientX;
      lastClickY = e.clientY;
    },
    { passive: true }
  );

  const getOriginIndex = () => {
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 800;
    const px = lastClickX || w / 2;
    const py = lastClickY || h / 2;
    const col = Math.max(0, Math.min(5, Math.floor((px / w) * 6)));
    const row = Math.max(0, Math.min(3, Math.floor((py / h) * 4)));
    return row * 6 + col;
  };

  document.addEventListener('astro:before-preparation', () => {
    const curtain = document.getElementById('obys-grid-curtain');
    if (!curtain) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tiles = curtain.querySelectorAll<HTMLElement>('[data-grid-tile]');
    curtain.classList.remove('hidden');
    curtain.classList.add('grid');

    if (reduced) {
      gsap.fromTo(curtain, { opacity: 0 }, { opacity: 1, duration: 0.16, ease: 'power1.out' });
      return;
    }

    gsap.set(curtain, { opacity: 1 });
    gsap.fromTo(
      tiles,
      { rotateY: 90, opacity: 0, scale: 0.92 },
      {
        rotateY: 0,
        opacity: 1,
        scale: 1,
        duration: 0.15,
        stagger: { amount: 0.13, grid: [4, 6], from: getOriginIndex() },
        ease: 'power2.out',
      }
    );
  });

  document.addEventListener('astro:after-swap', () => {
    const curtain = document.getElementById('obys-grid-curtain');
    if (!curtain) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tiles = curtain.querySelectorAll<HTMLElement>('[data-grid-tile]');
    const hideCurtain = () => {
      curtain.classList.add('hidden');
      curtain.classList.remove('grid');
    };

    if (reduced) {
      gsap.to(curtain, { opacity: 0, duration: 0.16, ease: 'power1.out', onComplete: hideCurtain });
      return;
    }

    curtain.classList.remove('hidden');
    curtain.classList.add('grid');
    gsap.fromTo(
      tiles,
      { rotateY: 0, opacity: 1, scale: 1 },
      {
        rotateY: -90,
        opacity: 0,
        scale: 0.92,
        duration: 0.17,
        stagger: { amount: 0.15, grid: [4, 6], from: getOriginIndex() },
        ease: 'power2.in',
        onComplete: hideCurtain,
      }
    );
  });
}

function bindHoverScramble() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer: fine)').matches;
  if (reduced || !fine) return;

  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const targets = document.querySelectorAll<HTMLElement>(
    '[data-nav-link], .btn-pill-lime, .btn-pill-ink'
  );

  targets.forEach((el) => {
    if (el.dataset.scrambleBound) return;
    el.dataset.scrambleBound = '1';

    // Pick text holder span so SVG icons are untouched
    const textTarget =
      el.tagName === 'A' && !el.querySelector('span')
        ? el
        : el.querySelector<HTMLElement>('span:not(:has(svg))') || el;
    const original = (textTarget.textContent || '').trim();
    if (!original || original.length > 26) return;
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', original);

    let rafId = 0;

    el.addEventListener('mouseenter', () => {
      if (rafId) cancelAnimationFrame(rafId);
      const start = performance.now();
      const dur = 240;

      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / dur);
        const locked = Math.floor(t * original.length);
        let out = '';
        for (let i = 0; i < original.length; i += 1) {
          const c = original[i];
          if (i < locked || c === ' ' || c === '’' || c === "'" || c === '-') {
            out += c;
          } else {
            out += chars[Math.floor(Math.random() * chars.length)];
          }
        }
        textTarget.textContent = out;
        if (t < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          textTarget.textContent = original;
          rafId = 0;
        }
      };
      rafId = requestAnimationFrame(tick);
    });

    el.addEventListener('mouseleave', () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      textTarget.textContent = original;
    });
  });
}

function initSlidingCenterNav() {
  const nav = document.querySelector<HTMLElement>('[data-sliding-nav]');
  const indicator = nav?.querySelector<HTMLElement>('[data-nav-indicator]');
  if (!nav || !indicator) return;

  const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('[data-nav-link]'));
  if (!links.length) return;

  let activeLink: HTMLAnchorElement | null =
    links.find((l) => l.classList.contains('is-active')) || null;

  const movePillTo = (target: HTMLAnchorElement | null) => {
    if (!target) {
      indicator.style.opacity = '0';
      return;
    }
    const navRect = nav.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    if (!r.width) return;
    indicator.style.width = `${r.width}px`;
    indicator.style.transform = `translateX(${r.left - navRect.left}px)`;
    indicator.style.opacity = '1';
  };

  const setActive = (next: HTMLAnchorElement | null) => {
    activeLink = next;
    links.forEach((l) => {
      const on = l === next;
      l.classList.toggle('is-active', on);
      l.classList.toggle('text-[#0B0C0E]', on);
      l.classList.toggle('text-[#F1EFEA]/85', !on);
    });
    movePillTo(next);
  };

  if (!nav.dataset.slideBound) {
    nav.dataset.slideBound = '1';
    links.forEach((link) => {
      link.addEventListener('mouseenter', () => {
        links.forEach((l) => {
          l.classList.toggle('text-[#0B0C0E]', l === link);
          l.classList.toggle('text-[#F1EFEA]/85', l !== link);
        });
        movePillTo(link);
      });
    });

    nav.addEventListener('mouseleave', () => {
      setActive(activeLink);
    });

    window.addEventListener('resize', () => movePillTo(activeLink), { passive: true });
  }

  // Homepage section scrollspy
  if (nav.dataset.isHome === 'true') {
    const sections = links
      .map((link) => {
        const id = link.dataset.sectionTarget;
        const sec = id ? document.getElementById(id) : null;
        return sec ? { link, sec } : null;
      })
      .filter((x): x is { link: HTMLAnchorElement; sec: HTMLElement } => Boolean(x));

    sections.forEach(({ link, sec }) => {
      ScrollTrigger.create({
        trigger: sec,
        start: 'top 52%',
        end: 'bottom 45%',
        onEnter: () => setActive(link),
        onEnterBack: () => setActive(link),
      });
    });

    // Clear active pill above sections when scrolled back into Hero top
    const hero = document.querySelector('[data-hero-stage]');
    if (hero) {
      ScrollTrigger.create({
        trigger: hero,
        start: 'top top',
        end: 'bottom 55%',
        onEnter: () => setActive(null),
        onEnterBack: () => setActive(null),
      });
    }
  }

  requestAnimationFrame(() => movePillTo(activeLink));
}

function initWordRevealHeadlines() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const headings = document.querySelectorAll<HTMLElement>('[data-word-reveal]');
  if (!headings.length) return;

  headings.forEach((h) => {
    if (h.dataset.wordsSplit) return;
    h.dataset.wordsSplit = '1';

    // Walk text nodes and wrap individual words in mask + rising span while preserving child elements (e.g. italic spans)
    const walkAndSplit = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const txt = node.textContent || '';
        if (!txt.trim()) return;
        const frag = document.createDocumentFragment();
        const parts = txt.split(/(\s+)/);
        for (const p of parts) {
          if (!p) continue;
          if (/^\s+$/.test(p)) {
            frag.appendChild(document.createTextNode(p));
          } else {
            const outer = document.createElement('span');
            outer.className = 'inline-block overflow-hidden align-baseline py-[0.14em] -my-[0.14em]';
            const inner = document.createElement('span');
            inner.className = 'word-reveal-inner inline-block';
            inner.textContent = p;
            outer.appendChild(inner);
            frag.appendChild(outer);
          }
        }
        node.parentNode?.replaceChild(frag, node);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        Array.from(node.childNodes).forEach(walkAndSplit);
      }
    };

    walkAndSplit(h);
    if (reduced) return;

    const inners = h.querySelectorAll<HTMLElement>('.word-reveal-inner');
    if (!inners.length) return;

    const isPageHeroTop = h.tagName === 'H1';
    gsap.from(inners, {
      yPercent: 110,
      duration: isPageHeroTop ? 0.55 : 0.8,
      stagger: isPageHeroTop ? 0.04 : 0.06,
      ease: 'power3.out',
      immediateRender: false,
      clearProps: 'transform',
      scrollTrigger: {
        trigger: h,
        start: 'top 90%',
        once: true,
      },
    });
  });
}

let viewportFailsafeIo: IntersectionObserver | null = null;

function initViewportRevealFailsafe() {
  viewportFailsafeIo?.disconnect();
  const targets = document.querySelectorAll<HTMLElement>(
    '.word-reveal-inner, [data-why-card], [data-why-headline], [data-sell-row], [data-dayone-step]'
  );
  if (!targets.length) return;

  viewportFailsafeIo = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        window.setTimeout(() => {
          if (parseFloat(getComputedStyle(el).opacity) < 0.9) {
            el.style.opacity = '1';
            if (el.style.transform && el.style.transform !== 'none') {
              el.style.transform = 'none';
            }
          }
        }, 420);
        viewportFailsafeIo?.unobserve(el);
      }
    },
    { threshold: 0.05 }
  );
  targets.forEach((t) => viewportFailsafeIo?.observe(t));
}

export function initGlobalChrome() {
  runPreloader();
  initLenis();
  initFloatingNavVisibility();
  initSlidingCenterNav();
  initCustomCursor();
  initMenuAndDialogs();
  initMobileBottomContactBar();
  initDesktopFloatingContact();
  bindEmailCopy();
  bindMagneticCtas();
  bindHoverScramble();
  bindObysGridTransition();
  initWordRevealHeadlines();
  initViewportRevealFailsafe();
  updateLiveIstClocks();

  if (istClockInterval) window.clearInterval(istClockInterval);
  istClockInterval = window.setInterval(updateLiveIstClocks, 60000);

  if (safetyTimer) window.clearTimeout(safetyTimer);
  safetyTimer = window.setTimeout(forceRevealFallback, 2000);
}

export function cleanupGlobalChrome() {
  destroyLenis();
  scrollNavCleanup?.();
  scrollNavCleanup = null;
  mobileBarCleanup?.();
  mobileBarCleanup = null;
  viewportFailsafeIo?.disconnect();
  viewportFailsafeIo = null;
  ScrollTrigger.getAll().forEach((t) => t.kill());
}
