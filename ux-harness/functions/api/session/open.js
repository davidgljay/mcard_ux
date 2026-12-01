// POST /api/session/open  { name } → { token }
// For people who arrive at ux.membershipcard.io without a personal link: makes them a participant
// (community "Open link") so the rest of the test works the same. No email is collected here, so the
// open page can't be used to send email to anyone. A daily cap limits abuse.
import { json, bad, randomId, now } from '../../../lib/util.js';

const DAILY_CAP = 200;

export async function onRequestPost({ request, env }) {
  const b = await request.json().catch(() => ({}));
  const name = String(b.name || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!name) return bad('Please enter your name');
  const since = now() - 24 * 3600 * 1000;
  const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM participants WHERE community = 'Open link' AND created_at > ?").bind(since).first();
  if (n >= DAILY_CAP) return bad('The test is full for today. Please try again tomorrow.', 429);
  const token = randomId(9);
  await env.DB.prepare('INSERT INTO participants (token, name, email, community, note, created_at) VALUES (?, ?, NULL, ?, ?, ?)')
    .bind(token, name, 'Open link', 'Started from ux.membershipcard.io', now()).run();
  return json({ token });
}
