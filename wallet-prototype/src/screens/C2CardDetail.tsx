import React from 'react';
import { Screen, Header, PhysicalCard, Section, AppGrid } from '../kit';
import { community as c, openSite } from '../data';

export default function C2CardDetail({ go }: { go: (id: string) => void }) {
  return (
    <Screen header={<Header back="My Cards" onBack={() => go('C1')} icons onIcon={(w) => go(w === 'messages' ? 'M1' : 'S1')} />}>
      <PhysicalCard community={c.name} type={c.cardType} holder={c.holder} granter={`From ${c.granter}`} verifiedBy={c.domain}
        onPress={() => go('C3')} onVerified={() => go('C3')} onGranter={() => go('C11')} onInfo={() => go('C3')} />
      <Section title="What this card unlocks">
        <AppGrid items={c.sites.map((s) => ({ name: s.name, onPress: () => { openSite(s); go('L1'); } }))} onAdd={() => go('C12')} />
      </Section>
    </Screen>
  );
}
