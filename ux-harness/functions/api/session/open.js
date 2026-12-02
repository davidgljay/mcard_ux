// POST /api/session/open  { name, email } → { token }
// For people who arrive at ux.membershipcard.io without a personal link: makes them a participant
// (token starting "o-", shown as "Open link" in the admin) so the rest of the test works the same.
// A daily cap limits abuse; emails still go only to David until EMAIL_MODE is "live".
import { json, bad, randomId, now, OPEN_PREFIX, EMAIL_RE } from '../../../lib/util.js';

const DAILY_CAP = 200;

export async function onRequestPost({ request, env }) {
  const b = await request.json().catch(() => ({}));
  const name = String(b.name || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  const email = String(b.email || '').trim().slice(0, 200);
  if (!name) return bad('Please enter your name');
  if (!EMAIL_RE.test(email)) return bad('Please enter a valid email address');
  const since = now() - 24 * 3600 * 1000;
  const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM participants WHERE (token LIKE 'o-%' OR community = 'Open link') AND created_at > ?").bind(since).first();
  if (n >= DAILY_CAP) return bad('The test is full for today. Please try again tomorrow.', 429);
  const token = OPEN_PREFIX + randomId(9);
  await env.DB.prepare('INSERT INTO participants (token, name, email, community, note, created_at) VALUES (?, ?, ?, NULL, NULL, ?)')
    .bind(token, name, email, now()).run();
  return json({ token });
}
