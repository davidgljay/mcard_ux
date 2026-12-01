import React, { useEffect, useState } from 'react';
import { View, Pressable } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Screen, Header, PhysicalCard, Section, AppGrid, Button, T, Box, Input, Notice } from '../kit';
import { ink, pencil, faint, paper, wash } from '../theme';
import { tenants as t } from '../data';
import { TEST, emit, session } from '../testmode';

// Giving a card (Lena as an organizer at the Eastside Tenants Union).
// Protocol: the card type's policy lets Organizers grant Member cards; a card offer is an open offer
// (link or QR) with a holder limit and an end date, claimed by the recipient (ClaimOpenOffer).

const who = () => session.grant.name.trim() || 'them';
const Who = () => session.grant.name.trim() || 'Your neighbor';

// C2T: the tenants union card, which can give cards.
export function C2Tenants({ go }: { go: (id: string) => void }) {
  return (
    <Screen header={<Header back="My Cards" onBack={() => go('C1')} icons onIcon={(w) => go(w === 'messages' ? 'M1' : 'S1')} />}>
      <PhysicalCard community={t.name} type={t.cardType} holder={t.holder} granter={`From ${t.granter}`} onGranter={() => go('C11')} />
      <Button label="Give someone a card" kind="secondary" onPress={() => go('G1')} />
      <Section title="What this card unlocks">
        <AppGrid items={[...t.sites.map((s) => ({ name: s.name })), ...t.links.map((l) => ({ name: l.name }))]} onAdd={() => go('C12')} />
      </Section>
      <Section title="Cards you’ve given">
        {t.given.map((g) => (
          <View key={g.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderColor: faint }}>
            <T style={{ flex: 1 }}>{g.name}</T><T s="small" muted>{g.type} · {g.status}</T>
          </View>
        ))}
      </Section>
    </Screen>
  );
}

function Choice({ title, sub, icon, selected, disabled, onPress }: { title: string; sub: string; icon?: React.ComponentProps<typeof Feather>['name']; selected?: boolean; disabled?: boolean; onPress?: () => void }) {
  return (
    <Pressable disabled={disabled} onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 10,
      borderWidth: selected ? 2.5 : 1.5, borderColor: disabled ? faint : ink, opacity: disabled ? 0.6 : 1 }}>
      {icon ? <Feather name={icon} size={22} color={disabled ? faint : ink} /> : null}
      <View style={{ flex: 1 }}>
        <T>{title}</T>
        <T s="small" muted>{sub}</T>
      </View>
      <Feather name={selected ? 'check-circle' : 'circle'} size={20} color={disabled ? faint : selected ? ink : pencil} />
    </Pressable>
  );
}

// G1: choose the card, who it's for, and how they'll get it.
export function G1GiveCard({ go }: { go: (id: string) => void }) {
  const [name, setName] = useState(session.grant.name);
  const [how, setHow] = useState<'link' | 'qr'>(session.grant.how);
  const next = () => { session.grant = { name, how }; go(how === 'link' ? 'G2' : 'G2Q'); };
  return (
    <Screen header={<Header back="Card" onBack={() => go('back')} />} footer={<Button label="Create card offer" onPress={next} />}>
      <T s="big">Give a card</T>
      <PhysicalCard community={t.name} type="Member" holder={name.trim() || undefined} granter={`Offered by ${t.holder}`} />
      <Section title="Which card">
        <Choice title="Member" sub="Building updates, meetings and repair requests" selected />
        <Choice title="Organizer" sub="Only the union’s board can give this card" disabled />
      </Section>
      <Section title="Who it’s for">
        <Input value={name} onChange={setName} placeholder="Their name (only you see this)" />
      </Section>
      <Section title="How they’ll get it">
        <Choice icon="message-circle" title="Send a link" sub="By text, email or chat" selected={how === 'link'} onPress={() => setHow('link')} />
        <Choice icon="maximize" title="Show a QR code" sub="They scan it with their phone, in person" selected={how === 'qr'} onPress={() => setHow('qr')} />
      </Section>
      <T s="small" muted>{how === 'link' ? 'Works for 1 person · ends in 7 days' : 'Works for 1 person · ends in 15 minutes'} · You can turn it off anytime</T>
    </Screen>
  );
}

// The phone's own share sheet (drawn by the phone, not the wallet).
function ShareSheet({ onPick, onCancel }: { onPick: () => void; onCancel: () => void }) {
  const apps: { name: string; icon: React.ComponentProps<typeof Feather>['name'] }[] = [
    { name: 'Messages', icon: 'message-circle' }, { name: 'Mail', icon: 'mail' }, { name: 'WhatsApp', icon: 'phone' }, { name: 'Copy', icon: 'copy' },
  ];
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end', zIndex: 10 }}>
      <View style={{ backgroundColor: paper, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 20, paddingBottom: 30, gap: 16 }}>
        <T s="small" muted center>Share card offer</T>
        <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
          {apps.map((a) => (
            <Pressable key={a.name} onPress={onPick} style={{ alignItems: 'center', gap: 6 }}>
              <View style={{ width: 54, height: 54, borderRadius: 14, backgroundColor: wash, alignItems: 'center', justifyContent: 'center' }}>
                <Feather name={a.icon} size={24} color={ink} />
              </View>
              <T s="small">{a.name}</T>
            </Pressable>
          ))}
        </View>
        <Pressable onPress={onCancel}><T center>Cancel</T></Pressable>
        <T s="small" muted center>Your phone’s share menu · not part of the wallet</T>
      </View>
    </View>
  );
}

// G2: the link is ready to share.
export function G2LinkReady({ go }: { go: (id: string) => void }) {
  const [sharing, setSharing] = useState(false);
  return (
    <Screen header={<Header back="Back" onBack={() => go('back')} />}
      overlay={sharing ? <ShareSheet onPick={() => { setSharing(false); go('G3'); }} onCancel={() => setSharing(false)} /> : null}
      footer={<Button label="Share link" onPress={() => setSharing(true)} />}>
      <T s="big">Your card offer is ready</T>
      <T>Send this link to {who()}. When they open it, they can accept a {t.name} Member card.</T>
      <Box style={{ padding: 14, gap: 4 }}>
        <T>{t.offerUrl}</T>
        <T s="small" muted>Works for 1 person · ends {t.offerEnds}</T>
      </Box>
      <T s="small" muted>Anyone with the link can use it, so send it only to {who()}.</T>
    </Screen>
  );
}

// G2Q: a QR code to scan in person.
export function G2QR({ go }: { go: (id: string) => void }) {
  return (
    <Screen header={<Header back="Back" onBack={() => go('back')} />} footer={<Button label="They’ve scanned it" onPress={() => go('G3')} />}>
      <T s="big" center>Have {who()} scan this</T>
      <T center muted>With their phone’s camera</T>
      <View style={{ alignItems: 'center', paddingVertical: 10 }}>
        <View style={{ padding: 14, borderWidth: 1.5, borderColor: ink, borderRadius: 12 }}>
          <MaterialCommunityIcons name="qrcode" size={200} color={ink} />
        </View>
      </View>
      <T s="small" muted center>Works for 1 person · ends in 15 minutes</T>
    </Screen>
  );
}

// G3: sent. The card is the recipient's once they accept.
export function G3Sent({ go }: { go: (id: string) => void }) {
  useEffect(() => { emit('task', { id: 'grant-card' }); }, []);
  const qr = session.grant.how === 'qr';
  return (
    <Screen header={<Header back="Card" onBack={() => go('C2T')} />}>
      <Notice icon="send" title={qr ? 'Card offer scanned' : 'Card offer sent'}>
        <T center muted>{Who()} can now accept a {t.name} Member card. You’ll get a message when they do.</T>
      </Notice>
      <Section title="Cards you’ve given">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderColor: faint }}>
          <T style={{ flex: 1 }}>{Who()}</T><T s="small" muted>Member · Waiting to accept</T>
        </View>
        {t.given.map((g) => (
          <View key={g.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderColor: faint }}>
            <T style={{ flex: 1 }}>{g.name}</T><T s="small" muted>{g.type} · {g.status}</T>
          </View>
        ))}
      </Section>
      <Pressable><T s="small" style={{ textDecorationLine: 'underline' }}>Turn off this offer</T></Pressable>
      {TEST ? (
        <Box style={{ padding: 14, gap: 6 }}>
          <T s="title">You finished part 2</T>
          <T>Feel free to look around. Press Done when you’re finished.</T>
        </Box>
      ) : <Button label="Back to my card" kind="secondary" onPress={() => go('C2T')} />}
    </Screen>
  );
}
