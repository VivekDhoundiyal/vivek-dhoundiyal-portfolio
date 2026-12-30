import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { formatTimeInZone, IST_TIMEZONE } from '../lib/timezone';

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;
let tickerFn: ((time: number) => void) | null = null;
let istClockInterval: number | undefined;
let safetyTimer: number | undefined;

export function forceRevealFallback() {
  document.querySelectorAll<HTMLElement>('[data-reveal], [data-hero-reveal], .hero-line-inner').forEach((el) => {
    el.style.opacity = '1';
    if (el.style.transform === 'translateY(100%)' || el.style.transform.includes('105%')) {
      el.style.transform = 'none';
    }
  });
}

function initLenis() {
  if (lenisInstance) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  if (reduced || coarse) return;

  lenisInstance = new Lenis({
    duration: 1.05,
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

  let alreadyDone = false;
  try {
    alreadyDone = sessionStorage.getItem('vd-preloader-done') === '1';
  } catch {}

  if (reduced || alreadyDone || document.documentElement.classList.contains('preloader-skip')) {
    preloader.remove();
    return;
  }

  const counterEl = document.getElementById('preloader-counter');
  const state = { val: 0 };
  let dismissed = false;

  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    try {
      sessionStorage.setItem('vd-preloader-done', '1');
    } catch {}
    document.documentElement.classList.add('preloader-skip');
    gsap.to(preloader, {
      yPercent: -100,
      duration: 0.55,
      ease: 'power4.inOut',
      onComplete: () => preloader.remove(),
    });
  };

  preloader.addEventListener('click', dismiss, { once: true });
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' || e.key === ' ') dismiss();
    },
    { once: true }
  );

  // Max 1.2s total sequence (0.55s count + 0.55s wipe)
  gsap.to(state, {
    val: 100,
    duration: 0.55,
    ease: 'power2.out',
    onUpdate: () => {
      if (counterEl) {
        counterEl.textContent = String(Math.round(state.val)).padStart(3, '0');
      }
    },
    onComplete: dismiss,
  });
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

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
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

      const viewEl = target?.closest('[data-cursor="view"]');
      const interactiveEl = target?.closest('a, button, summary, [role="button"]');

      if (viewEl) {
        ring.classList.add('is-view');
        ring.classList.remove('is-hover');
        label?.classList.remove('hidden');
      } else if (interactiveEl && !isNativeInput) {
        ring.classList.add('is-hover');
        ring.classList.remove('is-view');
        label?.classList.add('hidden');
      } else {
        ring.classList.remove('is-hover', 'is-view');
        label?.classList.add('hidden');
      }
    },
    { passive: true }
  );
}

function updateLiveIstClocks() {
  const istTime = formatTimeInZone(IST_TIMEZONE, new Date());
  document.querySelectorAll('[data-menu-ist-time], [data-footer-ist-time]').forEach((el) => {
    el.textContent = `Delhi, India · ${istTime} IST (UTC+5:30)`;
  });
}

function initMenuAndDialogs() {
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const menuOpen = document.getElementById('editorial-menu-open');
  const menuClose = document.getElementById('editorial-menu-close');
  const menuOverlay = document.getElementById('editorial-menu-overlay');
  const searchTrigger = document.getElementById('search-trigger');
  const searchDialog = document.getElementById('search-dialog') as HTMLDialogElement | null;
  const searchClose = document.getElementById('search-close');
  const searchInput = document.getElementById('site-search-input') as HTMLInputElement | null;

  const syncThemeButton = () => {
    if (!themeBtn) return;
    const isDark = root.classList.contains('dark');
    themeBtn.setAttribute('aria-pressed', String(isDark));
    themeBtn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  };
  syncThemeButton();

  if (themeBtn && !themeBtn.dataset.bound) {
    themeBtn.dataset.bound = '1';
    themeBtn.addEventListener('click', (e) => {
      const nextDark = !root.classList.contains('dark');
      const apply = () => {
        root.classList.toggle('dark', nextDark);
        try {
          localStorage.setItem('vd-theme', nextDark ? 'dark' : 'light');
        } catch {}
        syncThemeButton();
      };

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (!reduced && typeof doc.startViewTransition === 'function') {
        const rect = themeBtn.getBoundingClientRect();
        const x = (e as MouseEvent).clientX || rect.left + rect.width / 2;
        const y = (e as MouseEvent).clientY || rect.top + rect.height / 2;
        const maxR = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        );

        const transition = doc.startViewTransition(apply);
        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${maxR}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 380,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          })
          .catch(() => {});
      } else {
        apply();
      }
    });
  }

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
        gsap.fromTo(
          menuOverlay,
          { opacity: 0 },
          { opacity: 1, duration: 0.25, ease: 'power2.out' }
        );
        gsap.fromTo(
          links,
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: 'power3.out', clearProps: 'transform,opacity' }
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

  // Focus trap inside full-screen overlay menu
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
      const toast = btn.parentElement?.querySelector('[data-copy-toast]');
      copyIcon?.classList.add('hidden');
      checkIcon?.classList.remove('hidden');
      if (label) label.textContent = 'Copied';
      if (toast) toast.textContent = 'Email address copied to clipboard';
      window.setTimeout(() => {
        copyIcon?.classList.remove('hidden');
        checkIcon?.classList.add('hidden');
        if (label) label.textContent = 'Copy email';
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

function bindPageCurtain() {
  if (document.documentElement.dataset.curtainBound) return;
  document.documentElement.dataset.curtainBound = '1';

  document.addEventListener('astro:before-preparation', () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const curtain = document.getElementById('page-curtain');
    if (reduced || !curtain) return;
    curtain.classList.remove('hidden');
    gsap.fromTo(curtain, { yPercent: 100 }, { yPercent: 0, duration: 0.26, ease: 'power3.inOut' });
  });

  document.addEventListener('astro:after-swap', () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const curtain = document.getElementById('page-curtain');
    if (!curtain) return;
    if (reduced) {
      curtain.classList.add('hidden');
      return;
    }
    curtain.classList.remove('hidden');
    gsap.fromTo(
      curtain,
      { yPercent: 0 },
      {
        yPercent: -100,
        duration: 0.36,
        ease: 'power3.inOut',
        onComplete: () => curtain.classList.add('hidden'),
      }
    );
  });
}

export function initGlobalChrome() {
  runPreloader();
  initLenis();
  initCustomCursor();
  initMenuAndDialogs();
  bindEmailCopy();
  bindMagneticCtas();
  bindPageCurtain();
  updateLiveIstClocks();

  if (istClockInterval) window.clearInterval(istClockInterval);
  istClockInterval = window.setInterval(updateLiveIstClocks, 60000);

  if (safetyTimer) window.clearTimeout(safetyTimer);
  safetyTimer = window.setTimeout(forceRevealFallback, 2000);
}

export function cleanupGlobalChrome() {
  destroyLenis();
  ScrollTrigger.getAll().forEach((t) => t.kill());
}
