// Mock content only. No network calls, no real keys.
export const community = {
  name: 'Maple Street Farm',
  domain: 'maplestreetfarm.org', // the farm's website confirms its card types (DNS TXT record)
  cardType: 'Member',
  holder: 'Lena Ortiz',
  granter: 'Jo Alvarez',
  granterTitle: 'Volunteer lead',
  slotsLeft: 12,
  slots: 40,
  expires: 'Dec 31',
  sites: [] as Site[], // filled in below
};

// Rosa gave Lena her tenants union card.
export const rosa = {
  name: 'Rosa Medina',
  cardType: 'Board chair',
  since: 'January 2025',
  givenBy: 'Eastside Tenants Union board',
  givenByTitle: 'founding board',
  canDo: 'Can give Organizer and Member cards for Eastside Tenants Union',
};

export const jo = {
  name: 'Jo Alvarez',
  cardType: 'Volunteer lead',
  since: 'March 2026',
  givenBy: 'Sam Rivera',
  givenByTitle: 'Farm coordinator',
  canDo: 'Can give Member cards for Maple Street Farm',
};

export const history = [
  { date: 'Dec 10', title: 'Note added by Jo Alvarez', detail: 'Finished the safety orientation.' },
  { date: 'Dec 4', title: 'Endorsed by Sam Rivera', detail: '“Thanks for helping with the harvest!”' },
  { date: 'Nov 30', title: 'Card given to you', detail: 'From Jo Alvarez’s invite link.' },
];

export const otherCard = { community: 'Maple Street Farm', type: 'Harvest crew' };
export const secondCommunity = { community: 'Eastside Tenants Union', type: 'Organizer' };

// Lena's tenants union card. Organizers can give Member cards (part 2 of the user test).
export const tenants = {
  name: 'Eastside Tenants Union',
  domain: 'eastsidetenants.org',
  cardType: 'Organizer',
  holder: 'Lena Ortiz',
  granter: 'Rosa Medina',
  granterTitle: 'Board chair',
  sites: [] as Site[], // filled in below
  given: [
    { name: 'Marcus Lee', type: 'Member', status: 'Accepted' },
    { name: 'Tam Nguyen', type: 'Member', status: 'Accepted' },
  ],
  // People whose cards Lena already knows (from communities they share), for "Send to their card".
  known: [
    { name: 'Ana Ruiz', via: 'Maple Street Farm · Member' },
    { name: 'Priya Shah', via: 'Maple Street Farm · Member' },
    { name: 'Dev Patel', via: 'Bayview Food Co-op · Member' },
  ],
  newMember: 'Ana Ruiz',
  offerUrl: 'offers.membershipcard.io/eastside/invite-8kq3m',
  offerEnds: 'Dec 8',
};

// Sites a card unlocks. Each opens the card login (L1) and then its own stand-in page.
export type Site = {
  name: string; owner: string; domain: string; shares: string[]; asksForName?: boolean;
  card: { community: string; type: string }; cardScreen: string; // the card that logs in, and its detail screen
  intro: string; items: string[]; action: string; done: string; // the stand-in page after login
};
const farmCard = { community: community.name, type: community.cardType };
const tenantsCard = { community: tenants.name, type: tenants.cardType };
community.sites.push(
  { name: 'Volunteer shifts', owner: community.name, domain: 'shifts.maplestreetfarm.org', shares: ['That you hold a Maple Street Farm card'], asksForName: true,
    card: farmCard, cardScreen: 'C2', intro: 'Upcoming shifts', items: ['Sat · Harvest, 9–12', 'Sun · Compost, 10–12', 'Wed · Seedlings, 4–6'], action: 'Sign up', done: 'Signed up' },
  { name: 'Food share', owner: community.name, domain: 'food.maplestreetfarm.org', shares: ['That you hold a Maple Street Farm card'], asksForName: true,
    card: farmCard, cardScreen: 'C2', intro: 'This week’s share · pick up Thursday 4–7', items: ['Veggie box', 'Half dozen eggs', 'Fruit add-on'], action: 'Claim', done: 'Claimed' },
  { name: 'Tool library', owner: community.name, domain: 'tools.maplestreetfarm.org', shares: ['That you hold a Maple Street Farm card'],
    card: farmCard, cardScreen: 'C2', intro: 'Borrow for up to a week', items: ['Wheelbarrow', 'Post-hole digger', 'Pruning shears'], action: 'Borrow', done: 'Reserved' },
);
tenants.sites.push(
  { name: 'Repair requests', owner: tenants.name, domain: 'repairs.eastsidetenants.org', shares: ['That you hold an Eastside Tenants Union card', 'Your card type: Organizer'], asksForName: true,
    card: tenantsCard, cardScreen: 'C2T', intro: 'Report a problem in your building', items: ['Heat or hot water', 'Leaks or mold', 'Pests'], action: 'Report', done: 'Reported' },
  { name: 'Meeting sign-in', owner: tenants.name, domain: 'meet.eastsidetenants.org', shares: ['That you hold an Eastside Tenants Union card'], asksForName: true,
    card: tenantsCard, cardScreen: 'C2T', intro: 'Upcoming meetings', items: ['General meeting · Thu Dec 10, 7pm', 'Building captains · Mon Dec 14, 6:30pm'], action: 'RSVP', done: 'Going' },
);

// The site being logged in to right now. Screens set it with openSite before going to L1 or SITE.
export const site: Site = { ...community.sites[0] };
export function openSite(s: Site) { Object.assign(site, s); }
export const redirect = 'shifts.maplestreetfarm.org';

// My cards. The first is on top; the rest are stacked below.
export const myCards = [
  { community: 'Maple Street Farm', type: 'Member', holder: 'Lena Ortiz', granter: 'From Jo Alvarez' },
  { community: 'Maple Street Farm', type: 'Harvest crew', holder: 'Lena Ortiz', granter: 'From Sam Rivera' },
  { community: 'Eastside Tenants Union', type: 'Organizer', holder: 'Lena Ortiz', granter: 'From Rosa Medina' },
];

export type Msg = { id: string; from: string; title: string; community: string; text: string; when: string; announcement?: boolean; unread?: boolean };
export const announcements: Msg[] = [
  { id: 'a1', from: 'Sam Rivera', title: 'Farm coordinator', community: 'Maple Street Farm', text: 'Harvest festival this Saturday from noon! Bring a dish to share and a friend who’s curious about the farm.', when: '9:14', announcement: true, unread: true },
  { id: 'a2', from: 'Eastside board', title: 'Card granter', community: 'Eastside Tenants Union', text: 'The building meeting moved to Thursday at 7pm in the community room.', when: 'Yesterday', announcement: true },
];
export const clusters: { community: string; type: string; messages: Msg[] }[] = [
  { community: 'Maple Street Farm', type: 'Member', messages: [
    { id: 'm1', from: 'Jo Alvarez', title: 'Volunteer lead', community: 'Maple Street Farm', text: 'Welcome! Your first shift is Saturday at 9. Wear boots, we’ll be in the east beds.', when: '8:02', unread: true },
    { id: 'm2', from: 'Priya Shah', title: 'Member', community: 'Maple Street Farm', text: 'Want to share a ride to the farm on Saturday? I’m coming from 40th St.', when: 'Mon' },
  ] },
  { community: 'Eastside Tenants Union', type: 'Organizer', messages: [
    { id: 'm3', from: 'Marcus Lee', title: 'Member', community: 'Eastside Tenants Union', text: 'Did you get the notice from the landlord about the boiler?', when: 'Sun' },
  ] },
];
export const unknownCount = 2;

// Names Lena has chosen, kept in Settings. Each card uses one of them.
export const myNames = [
  { name: 'Lena Ortiz', usedAt: ['Maple Street Farm', 'Eastside Tenants Union'] },
  { name: 'Lena O.', usedAt: [] as string[] },
];

// Messages from verified cards you share no community with.
// `path` is how the card is verified, from the top (a verified web address or a community) down to the sender.
export const unknownMessages = [
  { id: 'u1', org: 'Metro Daily News', title: 'Staff journalist', name: 'Dana Whitfield', path: ['metrodailynews.com/newsroom', 'Staff journalist'], when: 'Tue',
    text: 'Hi Lena, I’m reporting a story on community farms in the East Bay and would love to talk with Maple Street Farm volunteers. Would you be open to a short call?' },
  { id: 'u2', org: 'Bayview Food Co-op', title: 'Member', name: 'R. Okafor', path: ['Bayview Food Co-op', 'Member'], when: 'Nov 20',
    text: 'Hi! I saw you at the seed swap. Is your tool library open to people from other co-ops?' },
];
