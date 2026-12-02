// Test mode: the prototype runs inside the UX test harness (ux.membershipcard.io) when opened with ?test=1.
// It starts on the text message, hides the screen index, fills a phone's screen, and tells the harness
// which screen is showing so session replays are labeled.
const w: any = typeof window !== 'undefined' ? window : undefined;

export const TEST = !!w && /[?&]test=1\b/.test(w.location?.search || '');
// Fill the screen when the viewport is phone-sized (the harness shows a phone frame on larger screens).
const outerWidth = (() => { try { return w.parent.innerWidth; } catch { return w?.innerWidth ?? 0; } })();
export const FULL = TEST && !!w && outerWidth < 600;

export function emit(type: string, data: Record<string, unknown> = {}) {
  if (!TEST || !w || w.parent === w) return;
  try { w.parent.postMessage({ source: 'wallet-prototype', type, ...data, t: Date.now() }, w.location.origin); } catch {}
}

// Small shared state for the stand-in partner site.
export const session: {
  loggedIn: Record<string, boolean>; part2: boolean; // loggedIn: by site domain
  grant: { name: string; how: 'card' | 'link' | 'qr'; sent?: boolean };
  given: Record<string, { type?: string; status?: string }>; // changes to cards Lena has given
  target: string; // the given card being updated or revoked
} = { loggedIn: {}, part2: false, grant: { name: '', how: 'card' }, given: {}, target: '' };

// In the user test the wallet is brand new: part 1 has only the farm card; part 2 adds the tenants union card.
export function testCards<T extends { community: string; type: string }>(cards: T[]): T[] {
  if (!TEST) return cards;
  return cards.filter((c) => (c.community === 'Maple Street Farm' && c.type === 'Member') || (session.part2 && c.community === 'Eastside Tenants Union'));
}
