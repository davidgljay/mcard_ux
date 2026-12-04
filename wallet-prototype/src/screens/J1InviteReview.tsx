import React from 'react';
import { View } from 'react-native';
import { Screen, T, PhysicalCard, Section, AppGrid, Button } from '../kit';
import { community as c } from '../data';

export default function J1InviteReview({ go }: { go: (id: string) => void }) {
  return (
    <Screen footer={<>
      <Button label="Accept card" onPress={() => go('J4')} />
      <Button label="Decline" kind="quiet" onPress={() => go('back')} />
    </>}>
      <View style={{ height: 20 }} />
      <T s="big">You’ve been offered a card</T>
      <T muted>It proves you’re affiliated with {c.name} and can be used to log in to their members-only resources across the internet.</T>
      <PhysicalCard community={c.name} type={c.cardType} granter={`Offered by ${c.granter}, ${c.granterTitle}`} onGranter={() => go('C11')} />
      <Section title="What this card unlocks">
        <AppGrid items={c.sites.map((s) => ({ name: s.name }))} />
      </Section>
      <T s="small" muted>{c.slotsLeft} of {c.slots} cards left · Link works until {c.expires} · No phone number or email needed</T>
      <T s="small" muted center>{c.granter} won’t be told if you decline.</T>
    </Screen>
  );
}
