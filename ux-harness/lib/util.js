// Shared helpers for the harness's Pages Functions.

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export const bad = (msg, status = 400) => json({ error: msg }, status);

// 128-bit random id, URL-safe.
export function randomId(bytes = 16) {
  const a = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export const now = () => Date.now();

// Look up a live session by id (the id is the upload credential). Finished sessions still accept late chunks.
export async function getSession(env, id) {
  if (!id || !/^[A-Za-z0-9_-]{16,40}$/.test(id)) return null;
  return env.DB.prepare('SELECT * FROM sessions WHERE id = ?').bind(id).first();
}

export const LIMITS = { events: 3 * 1024 * 1024, media: 12 * 1024 * 1024, text: 8000 };

export async function readLimited(request, max) {
  const len = Number(request.headers.get('content-length') || 0);
  if (len > max) return null;
  const buf = await request.arrayBuffer();
  return buf.byteLength > max ? null : buf;
}

export const pad = (n) => String(n).padStart(6, '0');

// People who started from the open page (ux.membershipcard.io) get tokens starting "o-";
// invited people never do. Earlier open sign-ups were marked with the community "Open link".
export const OPEN_PREFIX = 'o-';
export const isOpen = (p) => !!p && (String(p.token || '').startsWith(OPEN_PREFIX) || p.community === 'Open link');
// What to call someone in a greeting: every word but the last ("Cailleach Dé Weingart-Ryan" → "Cailleach Dé",
// "Lily Lamboy" → "Lily"); a one-word name is used as is.
export function firstName(full) {
  const w = String(full || '').trim().split(/\s+/).filter(Boolean);
  return w.length > 1 ? w.slice(0, -1).join(' ') : w[0] || 'there';
}
export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
