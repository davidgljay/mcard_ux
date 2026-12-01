// Cloudflare Worker entry for the UX test harness.
// Static files in public/ are served by Workers Static Assets; this Worker runs first only for
// /api/* (the session and admin functions) and /t/* (personal test links → the test page).
import * as start from '../functions/api/session/start.js';
import * as open from '../functions/api/session/open.js';
import * as sEvents from '../functions/api/session/[id]/events.js';
import * as sMedia from '../functions/api/session/[id]/media.js';
import * as sMark from '../functions/api/session/[id]/mark.js';
import * as sFinish from '../functions/api/session/[id]/finish.js';
import * as participants from '../functions/api/admin/participants.js';
import * as sessions from '../functions/api/admin/sessions.js';
import * as session from '../functions/api/admin/sessions/[id].js';
import * as aEvents from '../functions/api/admin/sessions/[id]/events.js';
import * as aMedia from '../functions/api/admin/sessions/[id]/media.js';

// [pattern, module]; :id captures one path segment.
const routes = [
  ['/api/session/start', start],
  ['/api/session/open', open],
  ['/api/session/:id/events', sEvents],
  ['/api/session/:id/media', sMedia],
  ['/api/session/:id/mark', sMark],
  ['/api/session/:id/finish', sFinish],
  ['/api/admin/participants', participants],
  ['/api/admin/sessions', sessions],
  ['/api/admin/sessions/:id', session],
  ['/api/admin/sessions/:id/events', aEvents],
  ['/api/admin/sessions/:id/media', aMedia],
].map(([p, mod]) => [new RegExp('^' + p.replace(':id', '(?<id>[^/]+)') + '/?$'), mod]);

const methodName = (m) => 'onRequest' + m[0] + m.slice(1).toLowerCase();

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Personal links /t/<token> all show the same test page, which reads the token from the address.
    if (url.pathname.startsWith('/t/')) {
      const res = await env.ASSETS.fetch(new Request(new URL('/test', url), request));
      const h = new Headers(res.headers);
      h.set('cache-control', 'no-store');
      h.set('permissions-policy', 'camera=(self), microphone=(self)');
      return new Response(res.body, { status: res.status, headers: h });
    }

    for (const [re, mod] of routes) {
      const m = url.pathname.match(re);
      if (!m) continue;
      const handler = mod[methodName(request.method)] || mod.onRequest;
      if (!handler) return new Response('Method not allowed', { status: 405 });
      return handler({ request, env, params: { ...(m.groups || {}) }, waitUntil: (p) => ctx.waitUntil(p) });
    }
    if (url.pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });
    return env.ASSETS.fetch(request);
  },
};
