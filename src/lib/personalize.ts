export interface PersonalizationContext {
  isPersonal: boolean;
  slug: string;
  name: string;
  company: string;
}

/**
 * Strips any character outside [a-zA-Z0-9 &.-], collapses whitespace, and caps length.
 */
export function sanitizeParam(raw: string | null | undefined, maxLen: number): string {
  if (!raw) return '';
  const cleaned = String(raw)
    .replace(/[^a-zA-Z0-9 &.\-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.slice(0, maxLen).trim();
}

export function titleCaseSlug(slug: string): string {
  let decoded = slug;
  try {
    decoded = decodeURIComponent(slug);
  } catch {
    decoded = slug;
  }
  const spaced = decoded.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  const cased = spaced
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  return sanitizeParam(cased, 40);
}

export function resolvePersonalization(pathname: string, search: string): PersonalizationContext {
  const match = pathname.match(/^\/for\/([^/]+)\/?$/i);
  if (!match) {
    return { isPersonal: false, slug: '', name: '', company: '' };
  }

  const rawSlug = match[1];
  const params = new URLSearchParams(search);
  const coParam = sanitizeParam(params.get('co'), 40);
  const name = sanitizeParam(params.get('name'), 30);
  const company = coParam || titleCaseSlug(rawSlug);

  return {
    isPersonal: Boolean(company),
    slug: rawSlug,
    name,
    company,
  };
}

export function buildPersonalWhatsAppHref(name: string, company: string): string {
  const msg = company
    ? name
      ? `Hi Vivek, ${name} here from ${company}. Let's talk.`
      : `Hi Vivek, reaching out from ${company}. Let's talk.`
    : "Hi Vivek, I found your website and would like to talk about a role.";
  return `https://wa.me/917503016766?text=${encodeURIComponent(msg)}`;
}

/**
 * Applies textContent-only personalization to the homepage DOM on /for/<slug> routes.
 */
export function applyPersonalization(
  doc: Document = document,
  pathname: string = window.location.pathname,
  search: string = window.location.search
): PersonalizationContext {
  const ctx = resolvePersonalization(pathname, search);

  const greetingPill = doc.querySelector<HTMLElement>('[data-personal-greeting]');
  const greetingText = doc.querySelector<HTMLElement>('[data-personal-greeting-text]');
  const heroLead = doc.querySelector<HTMLElement>('[data-hero-lead]');
  const videoTitle = doc.querySelector<HTMLElement>('[data-video-title]');
  const dayOneEyebrow = doc.querySelector<HTMLElement>('[data-dayone-eyebrow]');
  const contactLine = doc.querySelector<HTMLElement>('[data-contact-line]');
  const waLinks = doc.querySelectorAll<HTMLAnchorElement>('[data-wa-link]');

  if (!ctx.isPersonal || !ctx.company) {
    if (greetingPill) {
      greetingPill.hidden = true;
      greetingPill.classList.remove('inline-flex');
    }
    if (heroLead) {
      heroLead.textContent =
        "I've sold as a founder, so I know every deal pays someone's salary. Your next customers are already out there. I'll find them, get them on a call and get it signed.";
    }
    if (dayOneEyebrow) dayOneEyebrow.textContent = 'If you hire me';
    if (contactLine) {
      contactLine.textContent =
        "You built the product. Let me bring in the customers. One message, and I'll reply within hours.";
    }
    const defaultWa = buildPersonalWhatsAppHref('', '');
    waLinks.forEach((a) => {
      a.href = defaultWa;
    });
    return ctx;
  }

  if (greetingPill && greetingText) {
    const finalMessage = ctx.name
      ? `Hi ${ctx.name}, I made this page for ${ctx.company}.`
      : `Made for the team at ${ctx.company}.`;
    greetingPill.hidden = false;
    greetingPill.classList.add('inline-flex');

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof requestAnimationFrame === 'undefined' || greetingPill.dataset.decoded === '1') {
      greetingText.textContent = finalMessage;
    } else {
      greetingPill.dataset.decoded = '1';
      const glyphPool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
      const durationMs = 1200;
      const startTs = performance.now();

      const step = (now: number) => {
        const progress = Math.min(1, (now - startTs) / durationMs);
        const lockedCount = Math.floor(progress * finalMessage.length);
        let nextText = '';
        for (let i = 0; i < finalMessage.length; i += 1) {
          const ch = finalMessage[i];
          if (i < lockedCount || ch === ' ' || ch === '.' || ch === ',') {
            nextText += ch;
          } else {
            nextText += glyphPool[Math.floor(Math.random() * glyphPool.length)];
          }
        }
        greetingText.textContent = nextText;
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          greetingText.textContent = finalMessage;
        }
      };
      requestAnimationFrame(step);
    }
  }

  if (heroLead) {
    heroLead.textContent = `I've sold as a founder, so I know every deal pays someone's salary. ${ctx.company}'s next customers are already out there. I'll find them, get them on a call and get it signed.`;
  }

  if (videoTitle) {
    videoTitle.textContent = `A 45-second hello for ${ctx.company}`;
  }

  if (dayOneEyebrow) {
    dayOneEyebrow.textContent = `If ${ctx.company} hires me`;
  }

  if (contactLine) {
    contactLine.textContent = ctx.name
      ? `${ctx.name}, you built ${ctx.company}. Let me bring in the customers. One message, and I'll reply within hours.`
      : `You built ${ctx.company}. Let me bring in the customers. One message, and I'll reply within hours.`;
  }

  const personalizedWa = buildPersonalWhatsAppHref(ctx.name, ctx.company);
  waLinks.forEach((a) => {
    a.href = personalizedWa;
  });

  return ctx;
}
