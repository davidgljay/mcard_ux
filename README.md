# Membership Card UX

Design prototypes and user testing for the Membership Card wallet. The protocol itself, its specs, and the design briefs and plans behind this work live in the `card_protocol` repo (`design_briefs/`, `plans/wallet-wireframes-*`, `plans/ux-test-harness-*`).

| Folder | What it is |
|---|---|
| [`wallet-prototype/`](wallet-prototype) | Lo-fi clickable wireframes of the wallet app (Expo / React Native, exported for the web). Open `#index` for every screen; `?test=1` runs it in test mode for the harness. |
| [`walkthrough/`](walkthrough) | The full clickable wireframe set: every screen and use case, plus the card-type editor. One static HTML file, served at ux.membershipcard.io/walkthrough/. |
| [`ux-harness/`](ux-harness) | Self-guided user tests at ux.membershipcard.io (Cloudflare Pages): per-person links, optional camera and voice, click replay, survey, emails. Its build pulls in `../wallet-prototype` and `../walkthrough`, so keep the folders side by side. |
