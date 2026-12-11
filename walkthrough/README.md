# Walkthrough — full wireframe set

Served at **ux.membershipcard.io/walkthrough/** (copied into the harness's `public/walkthrough/` by `ux-harness/build.sh`). One self-contained HTML file: no build step, no dependencies. To review locally, open `index.html` in a browser.

Left: every screen, grouped by area and tagged with its priority. Middle: the phone (everything is clickable). Right: notes for that screen, its use cases, and links to its states and variants. **Map** shows every screen and the use-case coverage table.

This is separate from `wallet-prototype/`, the Expo prototype used in user tests. The walkthrough covers every use case and the card-type editor, for review with partners and the team.

## What's in it

- Every screen in the Brief 03 IA (J, L, C, M, S), with the round 1–3 changes and D13–D15 applied.
- Every Hero, P0, P1 and Later use case in Brief 02 (65 of 65 in scope have a screen). UC48, UC65 and UC66 stay out of scope.
- **Card types (new).** Card-type creation is back in the UX: an 8-step editor (CT1–CT9) reached from "+ New card type" on a card-type manager's card, plus change (CTE), managers (CTM), limits for others (CTL), retire (CTR) and members-only rooms (R1). Each step maps to a policy field; "See the technical version" on the review step shows the policy JSON the choices would write.
- One demo wallet with a card on each rung: Oakland Tool Library Member (member), Maple Street Farm Volunteer lead (inviter + steward), Eastside Tenants Union Organizer (card-type manager), and the Early Adopter card.

## Card-type editor → policy fields

| Step | On screen | Policy field |
|---|---|---|
| 1 | Name and purpose | none yet (SG-7) |
| 2 | Details on each card, who can change each | `field_definitions[].update_policy` |
| 3 | What it unlocks (sites, links, rooms) | `preferred_services`; plain links SG-1 |
| 4 | Logo, colour / image / plain | none yet (SG-7); no-text check SG-6 |
| 5 | Who can give it, by link or offer, who can receive it, give-it-on depth | `requester_predicate`, `allow_open_offers`, `recipient_predicate`, `chain_depth_at_most` |
| 6 | Notes and endorsements; quiet vs. warning revocation; who can change the card type | append-only notes `update_policy`; `revocation_permissions` 8xx/9xx; SG-3 |
| 7 | How long cards last; stop giving it out | a "valid until" detail (code 301); policy `valid_until` |
| — | Limits for card types others make | `policy_creation.field_restrictions` |

Change a card type (CTE) labels each section **Everyone now** (read live: sites, look, update/revoke rights) or **New cards** (checked against the snapshot a card was given under: details, who can give it).

**Left out:** vote-based granting, updating and revocation. The editor shows "Coming later" notes where they'll go, and the spec now says this is coming (§1 and §5 Future Considerations).

## Review round, 2026-12-10

- Wording: "With this card you can access…", "You've been offered a card", "Suggest something else", "Your name in this community", "Building rep card type is ready", "I already have membership cards stored in a different app". Cut the phone-lock line on J4.
- Headshots: an optional picture per card (like names), shown small on the card face. Chosen at J4/J4E, changed in C3N, saved in Settings → **Names & profiles** (S1P: names, pictures, address, phone, email, pronouns, and what each card shares).
- Login (L1): "They'll see" is a bulleted list.
- Card info (C3): compact key–value blocks instead of row panels (row padding tightened everywhere). The verification path now ends at the Membership Card root, through the community's confirmed web address.
- Suggest something else (C12): suggested resources (Voting, Resource map, Calendar, Rideshare, Free stuff directory, Show more).
- Messages (M1): one group per card, drawn as the card, with announcements at the top of each group. Messages sit on translucent white; image cards fade to their main colour. Three per group, then "N more". "Cards you don't know" is one box listing only the organizations.
- New message (M3): From, then **To**, which opens contacts (M3T, several people allowed) with **Make an announcement** at the top (M3A: check off card types). Introductions and the single-use-invite row are cut. Conversation: "Message" placeholder and a send icon. The co-signed statement is cut (UC23 deferred: it reads like a vote).
- Card types: "+ Create a new card type…" in the invite link's card-type menu opens a quick-create screen (CTQ): name, plus who can offer, update and revoke it. Each choice is "Just me", this community's card types, or card types from other communities (tucked away). The CT0 list looks like My Cards, with handed-out and open-offer counts. Step 2 adds "What does each card request?" (recipient-supplied, not stored on the card). Step 6 adds "Me" for quiet revocation.

## Review round 2, 2026-12-10

- Card-type editor is now 7 steps. Step 1 is **Name and look**: name (with the required "Eastside Tenants Union" prefix), description, logo (fixed when a rule from above sets it), and background (changeable). The separate look step is gone.
- Step 2 shows an example card with its details, and **What does each card ask for?**: built-in Name, Profile picture, Email and Phone, each with its own validation, plus "+ Ask for something else" (CT3Q).
- Who can give it: a plain list of card types, including the one being created. Field-matching and "give it on" are removed (out of scope for the UX).
- Revocation: "Publicly revoke a card for causing harm"; "Me" is on all three lists. "Who can change this card type" is out of the creation flow (still in Change a card type → CTM).
- Limits for others: card name must include "Eastside Tenants Union"; logo must be the ETU logo.
- Messages: reply, react (emoji picker), forward and report are icons; "Delete" offers for me / for everyone. Report shows who receives it. Contacts are grouped in card-styled bands with headshots; the To list shows headshots.
- Revoke dialogue: "They no longer qualify" uses the new code 805 (added to `update_codes.md`).
- Fixed: pinned buttons no longer scroll with the page, so nothing hides under Next.
