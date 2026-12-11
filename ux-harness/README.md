# UX test harness (ux.membershipcard.io)

Self-guided user tests of the wallet prototype: per-person links, optional camera + voice, click/tap replay, a 5-question survey, emails.
Plans and setup guide live in the card_protocol repo: `plans/ux-test-harness-*.md` and `plans/ux-test-harness-cloudflare-setup.md`. Wording: [`COPY.md`](COPY.md)

```
src/worker.js      Worker entry: routes /api/* to the handlers and /t/<token> to the test page; everything else is a static file
public/            static pages: test page, admin (/admin), prototype, walkthrough + vendor (built)
functions/api/     request handlers: session/* (participant uploads) and admin/* (Access-protected)
lib/               shared server code: emails, admin check, R2 helpers
migrations/        D1 schema
scripts/copy.mjs   COPY.md → public/copy.json + lib/copy.json
build.sh           builds the prototype in test mode into public/prototype, copies ../walkthrough to public/walkthrough, copies rrweb, builds copy
```

## Run locally

```bash
npm install
./build.sh
npx wrangler d1 migrations apply ux_harness --local
printf 'ADMIN_LOCAL=1\nNOTIFY_EMAIL=you@example.com\nFROM_EMAIL=UX <ux@mail.membershipcard.io>\n' > .dev.vars   # never commit
npx wrangler dev --port 8788
```

Open http://localhost:8788/admin/ to make a link, then open the link. Without `RESEND_API_KEY`, emails are printed to the terminal instead of sent.

## Deploy (Cloudflare Worker, Git-connected)

- Workers Builds settings: root directory `ux-harness` · build command `npm ci && ./build.sh` · deploy command `npx wrangler deploy` · production branch `main`.
- The Worker's name in Cloudflare must match `name` in `wrangler.toml` (`ux-harness`).
- First deploy only: create the tables, from the D1 console (paste `migrations/0001_init.sql`) or `npx wrangler d1 migrations apply ux_harness --remote`.
- `wrangler.toml` holds the bindings and `EMAIL_MODE`; `keep_vars = true` keeps dashboard variables. Keep `EMAIL_MODE = "test"` until David approves real email (D21).
- Set in the dashboard only: `RESEND_API_KEY` (secret), `NOTIFY_EMAIL`, `FROM_EMAIL`; optionally `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD` so admin handlers verify Access's signature too.

## What gets recorded

- Replay (rrweb) of the test page and the prototype frame, inputs masked, uploaded every 5 s → R2 `sessions/<id>/events/`.
- If allowed: front camera + mic, 5 s slices → R2 `sessions/<id>/media/`.
- Markers: each screen shown, shift sign-up, Done, camera on/off.
- D1: participants, sessions, media index, answers. R2 lifecycle deletes after 90 days; admin delete removes immediately.
