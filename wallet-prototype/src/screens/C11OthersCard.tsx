import React from 'react';
import { Screen, Header, PhysicalCard, Section, TrustSteps, Button } from '../kit';
import { community as c, jo, rosa, tenants as t } from '../data';

type Person = typeof jo;

// Someone else's card, opened from "Offered by" or "From". Shows only what the card shares,
// and its lineage back to the community's website and the Membership Card root.
function OthersCard({ go, p, community, domain }: { go: (id: string) => void; p: Person; community: string; domain: string }) {
  return (
    <Screen header={<Header back="Back" onBack={() => go('back')} />}>
      <PhysicalCard community={community} type={p.cardType} holder={p.name} granter={`From ${p.givenBy}`} verifiedBy={domain}
        fine={[
          { label: 'Name chosen by them' },
          { label: 'Holder since', value: p.since },
          { label: p.canDo },
          { label: 'Invited by', value: `${p.givenBy}${p.givenByTitle ? `, ${p.givenByTitle}` : ''}` },
        ]} fineOpen />
      <Button label={`Message ${p.name.split(' ')[0]}`} kind="secondary" />
      <Section title="How we know this card is real">
        <TrustSteps steps={[
          { title: `${p.name}’s card`, detail: `${p.cardType} · given ${p.since}` },
          { title: community, detail: `Its website, ${domain}, confirms these card types`, trusted: true },
          { title: 'Membership Card', detail: 'The shared list that checks each community’s website', trusted: true },
        ]} />
      </Section>
    </Screen>
  );
}

export default function C11OthersCard({ go }: { go: (id: string) => void }) {
  return <OthersCard go={go} p={jo} community={c.name} domain={c.domain} />;
}

// C11R: Rosa's card (she gave Lena the tenants union card).
export function C11Rosa({ go }: { go: (id: string) => void }) {
  return <OthersCard go={go} p={rosa} community={t.name} domain={t.domain} />;
}
