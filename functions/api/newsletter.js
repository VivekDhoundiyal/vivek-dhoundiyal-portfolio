const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'Invalid request format.' }, 400);
  }

  // Honeypot check: return generic success without saving to avoid tipping off bots
  if (typeof body?.company === 'string' && body.company.trim().length > 0) {
    return json({ ok: true, message: 'Subscribed. Thanks for reading.' }, 200);
  }

  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email || !EMAIL_RE.test(email) || email.length > 254) {
    return json({ ok: false, error: 'Please enter a valid email address.' }, 400);
  }

  const sourcePage =
    typeof body?.sourcePage === 'string' ? body.sourcePage.slice(0, 200) : '/';
  const token =
    typeof body?.turnstileToken === 'string' ? body.turnstileToken.trim() : '';

  if (!token) {
    return json(
      { ok: false, error: 'Please complete the human verification check and try again.' },
      400
    );
  }

  const secret = env?.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return json(
      {
        ok: false,
        error: 'Newsletter verification is not configured on this server yet.',
      },
      500
    );
  }

  try {
    const formData = new FormData();
    formData.append('secret', secret);
    formData.append('response', token);
    const ip = request.headers.get('CF-Connecting-IP');
    if (ip) formData.append('remoteip', ip);

    const verifyRes = await fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      body: formData,
    });
    const verifyJson = await verifyRes.json();

    if (!verifyJson?.success) {
      return json(
        {
          ok: false,
          error: 'Verification did not pass. Please refresh the check and try again.',
        },
        400
      );
    }
  } catch {
    return json(
      { ok: false, error: 'Could not reach verification service. Please try again shortly.' },
      502
    );
  }

  if (!env?.DB) {
    return json({ ok: false, error: 'Database binding is unavailable.' }, 500);
  }

  try {
    const now = Math.floor(Date.now() / 1000);
    const existing = await env.DB.prepare(
      'SELECT id FROM subscribers WHERE email = ? LIMIT 1'
    )
      .bind(email)
      .first();

    if (existing) {
      return json({
        ok: true,
        alreadySubscribed: true,
        message: "You're already subscribed — thanks for reading.",
      });
    }

    await env.DB.prepare(
      'INSERT INTO subscribers (email, created_at, source_page, confirmed) VALUES (?, ?, ?, 1)'
    )
      .bind(email, now, sourcePage)
      .run();

    return json({
      ok: true,
      message: 'Subscribed. One practical B2B sales note a month — coming your way.',
    });
  } catch {
    return json(
      {
        ok: false,
        error: 'Could not save your email right now. You can reach me directly at VivekDhoundiyal2901@gmail.com.',
      },
      500
    );
  }
}
