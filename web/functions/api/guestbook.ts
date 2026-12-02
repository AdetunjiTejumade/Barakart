/**
 * Guestbook — Cloudflare Pages Function at POST /api/guestbook.
 *
 * 1. Rejects spam: hidden honeypot field, Cloudflare Turnstile (when TURNSTILE_SECRET is set),
 *    and at most 5 entries per visitor per hour (when the GUESTBOOK_KV binding exists).
 * 2. Emails the entry to Alabi through Resend (when EMAIL_API_KEY is set).
 * 3. Saves it to Sanity as an unapproved `guestbookEntry` (when GUESTBOOK_WRITE_TOKEN is set);
 *    Alabi approves entries in the Studio before they appear anywhere.
 *
 * Works with any of these missing, so the form never errors during development.
 */
interface Env {
  TURNSTILE_SECRET?: string
  EMAIL_API_KEY?: string
  EMAIL_TO?: string
  EMAIL_FROM?: string
  SANITY_PROJECT_ID?: string
  SANITY_DATASET?: string
  GUESTBOOK_WRITE_TOKEN?: string
  GUESTBOOK_KV?: {get(k: string): Promise<string | null>; put(k: string, v: string, o?: {expirationTtl?: number}): Promise<void>}
}

type Ctx = {request: Request; env: Env}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {status, headers: {'Content-Type': 'application/json'}})

const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max)

export const onRequestPost = async ({request, env}: Ctx) => {
  const wantsJson = (request.headers.get('Accept') ?? '').includes('application/json')
  const done = (ok: boolean, error?: string, status = 200) =>
    wantsJson
      ? json(ok ? {ok} : {ok, error}, status)
      : Response.redirect(new URL(ok ? '/?signed=1#guestbook' : '/?error=1#guestbook', request.url).toString(), 303)

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return done(false, 'That didn’t send.', 400)
  }

  // Honeypot: people never fill this in. Pretend it worked.
  if (clean(form.get('website'), 200)) return done(true)

  const name = clean(form.get('name'), 80)
  const email = clean(form.get('email'), 120)
  const message = clean(form.get('message'), 1500)
  if (!name || !message) return done(false, 'Please add your name and a note.', 422)
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return done(false, 'That email address doesn’t look right.', 422)

  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown'

  if (env.TURNSTILE_SECRET) {
    const token = clean(form.get('cf-turnstile-response'), 4096)
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({secret: env.TURNSTILE_SECRET, response: token, remoteip: ip}),
    })
    const v = (await r.json()) as {success?: boolean}
    if (!v.success) return done(false, 'We couldn’t check you’re human. Please try again.', 403)
  }

  if (env.GUESTBOOK_KV) {
    const key = `rate:${ip}`
    const n = Number((await env.GUESTBOOK_KV.get(key)) ?? 0)
    if (n >= 5) return done(false, 'Thank you. That’s plenty of notes for one hour.', 429)
    await env.GUESTBOOK_KV.put(key, String(n + 1), {expirationTtl: 3600})
  }

  const tasks: Promise<unknown>[] = []

  if (env.EMAIL_API_KEY && env.EMAIL_TO) {
    tasks.push(
      fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {Authorization: `Bearer ${env.EMAIL_API_KEY}`, 'Content-Type': 'application/json'},
        body: JSON.stringify({
          from: env.EMAIL_FROM ?? 'Barakart guestbook <onboarding@resend.dev>',
          to: [env.EMAIL_TO],
          reply_to: email || undefined,
          subject: `Guestbook: a note from ${name}`,
          text: `${message}\n\nFrom ${name}${email ? ` <${email}>` : ''}\n\nApprove it in the Studio to show it on the site.`,
        }),
      }),
    )
  }

  if (env.SANITY_PROJECT_ID && env.GUESTBOOK_WRITE_TOKEN) {
    const dataset = env.SANITY_DATASET ?? 'production'
    tasks.push(
      fetch(`https://${env.SANITY_PROJECT_ID}.api.sanity.io/v2025-01-01/data/mutate/${dataset}`, {
        method: 'POST',
        headers: {Authorization: `Bearer ${env.GUESTBOOK_WRITE_TOKEN}`, 'Content-Type': 'application/json'},
        body: JSON.stringify({
          // The "guestbook." ID prefix keeps notes (names, emails) private: in a public dataset,
          // documents whose ID contains a dot can only be read with a token.
          mutations: [{create: {_id: `guestbook.${crypto.randomUUID()}`, _type: 'guestbookEntry', name, email: email || undefined, message, approved: false, receivedAt: new Date().toISOString()}}],
        }),
      }),
    )
  }

  // Nowhere to deliver the note yet: say so rather than pretend it was sent.
  if (!tasks.length) return done(false, 'The guestbook isn’t open yet. Please try again soon.', 503)

  const results = await Promise.allSettled(tasks)
  const failed = results.filter((r) => r.status === 'rejected' || (r.status === 'fulfilled' && r.value instanceof Response && !r.value.ok))
  if (tasks.length && failed.length === tasks.length) return done(false, 'Your note didn’t reach Alabi.', 502)
  return done(true)
}
