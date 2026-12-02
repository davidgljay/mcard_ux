import React, { useEffect, useState } from 'react';
import { View, Pressable } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Screen, Header, PhysicalCard, Section, AppGrid, Button, T, Box, Input, Notice } from '../kit';
import { ink, pencil, faint, paper, wash } from '../theme';
import { tenants as t } from '../data';
import { TEST, emit, session } from '../testmode';

// Giving a card (Lena as an organizer at the Eastside Tenants Union).
// Protocol: the card type's policy lets Organizers grant Member cards. "Send to their card" addresses the
// offer to a card the recipient already holds (delivered as a message to their wallet); a link or QR code
// is an open offer with a holder limit and an end date, claimed by the recipient (ClaimOpenOffer).
// Updating a card re-issues it; revoking it is a revocation the holder and anyone checking the card will see.

type Given = { name: string; type: string; status: string };
type How = 'card' | 'link' | 'qr';

const who = () => session.grant.name.trim() || 'them';
const Who = () => session.grant.name.trim() || 'Your neighbor';

// Cards Lena has given, with any changes made in this session.
function givenList(): Given[] {
  const list: Given[] = [...t.given];
  if (session.grant.sent) list.unshift({ name: Who(), type: 'Member', status: 'Waiting to accept' });
  return list.map((g) => ({ ...g, ...(session.given[g.name] || {}) }));
}

// "Cards you've given": each row opens a small menu.
function GivenRows({ onMenu }: { onMenu: (g: Given) => void }) {
  return (
    <>
      {givenList().map((g) => (
        <Pressable key={g.name} onPress={() => onMenu(g)} accessibilityLabel={`Options for ${g.name}`}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderColor: faint }}>
          <T style={{ flex: 1, color: g.status === 'Revoked' || g.status === 'Offer cancelled' ? pencil : ink }}>{g.name}</T>
          <T s="small" muted>{g.type} · {g.status}</T>
          <Feather name="more-horizontal" size={20} color={ink} />
        </Pressable>
      ))}
    </>
  );
}

// The menu for one card you've given (drawn by the wallet, as a bottom sheet).
function GivenMenu({ g, go, onClose }: { g: Given; go: (id: string) => void; onClose: () => void }) {
  const waiting = g.status === 'Waiting to accept';
  const done = g.status === 'Revoked' || g.status === 'Offer cancelled';
  const pick = (fn: () => void) => () => { onClose(); fn(); };
  const items: { label: string; icon: React.ComponentProps<typeof Feather>['name']; onPress: () => void; danger?: boolean }[] = done ? [] : waiting ? [
    { label: 'Send the offer again', icon: 'send', onPress: () => {} },
    { label: 'Cancel this offer', icon: 'x-circle', danger: true, onPress: () => { session.given[g.name] = { status: 'Offer cancelled' }; } },
  ] : [
    { label: 'Update card', icon: 'edit-2', onPress: () => { session.target = g.name; go('G4'); } },
    { label: 'Revoke card', icon: 'slash', danger: true, onPress: () => { session.target = g.name; go('G5'); } },
  ];
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end', zIndex: 10 }}>
      <View style={{ backgroundColor: paper, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 20, paddingBottom: 30, gap: 4 }}>
        <T s="title">{g.name}</T>
        <T s="small" muted>{t.name} · {g.type} · {g.status}</T>
        <View style={{ height: 8 }} />
        {items.map((it) => (
          <Pressable key={it.label} onPress={pick(it.onPress)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderTopWidth: 1, borderColor: faint }}>
            <Feather name={it.icon} size={20} color={ink} />
            <T style={{ textDecorationLine: it.danger ? 'underline' : 'none' }}>{it.label}</T>
          </Pressable>
        ))}
        {done ? <T s="small" muted>Nothing more to do here.</T> : null}
        <Pressable onPress={onClose} style={{ paddingTop: 12 }}><T center>Close</T></Pressable>
      </View>
    </View>
  );
}

// C2T: the tenants union card, which can give cards.
export function C2Tenants({ go }: { go: (id: string) => void }) {
  const [menu, setMenu] = useState<Given | null>(null);
  return (
    <Screen header={<Header back="My Cards" onBack={() => go('C1')} icons onIcon={(w) => go(w === 'messages' ? 'M1' : 'S1')} />}
      overlay={menu ? <GivenMenu g={menu} go={go} onClose={() => setMenu(null)} /> : null}>
      <PhysicalCard community={t.name} type={t.cardType} holder={t.holder} granter={`From ${t.granter}`} verifiedBy={t.domain}
        onPress={() => go('C3T')} onVerified={() => go('C3T')} onGranter={() => go('C11R')} onInfo={() => go('C3T')} />
      <Button label="Give someone a card" kind="secondary" onPress={() => go('G1')} />
      <Section title="What this card unlocks">
        <AppGrid items={[...t.sites.map((s) => ({ name: s.name })), ...t.links.map((l) => ({ name: l.name }))]} onAdd={() => go('C12')} />
      </Section>
      <Section title="Cards you’ve given">
        <GivenRows onMenu={setMenu} />
      </Section>
    </Screen>
  );
}

// A compact choice row, so the whole G1 screen fits on a phone.
function Choice({ title, sub, icon, selected, disabled, onPress, tag }: { title: string; sub: string; icon?: React.ComponentProps<typeof Feather>['name']; selected?: boolean; disabled?: boolean; onPress?: () => void; tag?: string }) {
  return (
    <Pressable disabled={disabled} onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 7, paddingHorizontal: 10, borderRadius: 10,
      borderWidth: selected ? 2.5 : 1.5, borderColor: disabled ? faint : ink, opacity: disabled ? 0.6 : 1 }}>
      {icon ? <Feather name={icon} size={18} color={disabled ? faint : ink} /> : null}
      <View style={{ flex: 1 }}>
        <T>{title}{tag ? <T s="small" muted>{`  ${tag}`}</T> : null}</T>
        {sub ? <T s="small" muted numberOfLines={1}>{sub}</T> : null}
      </View>
      <Feather name={selected ? 'check-circle' : 'circle'} size={18} color={disabled ? faint : selected ? ink : pencil} />
    </Pressable>
  );
}

// G1: choose the card, who it's for, and how they'll get it.
export function G1GiveCard({ go }: { go: (id: string) => void }) {
  const [name, setName] = useState(session.grant.name);
  const [how, setHow] = useState<How>(session.grant.how);
  const next = () => { session.grant = { ...session.grant, name, how }; go(how === 'card' ? 'G2C' : how === 'link' ? 'G2' : 'G2Q'); };
  return (
    <Screen header={<Header back="Card" onBack={() => go('back')} />} footer={<Button label="Next" onPress={next} />}>
      <T s="big">Give someone a card</T>
      <Section title="Which card">
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10, borderWidth: 2.5, borderColor: ink }}>
            <Feather name="check-circle" size={16} color={ink} /><T>Member</T>
          </View>
          <View style={{ flex: 1, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 10, borderWidth: 1.5, borderColor: faint, opacity: 0.6 }}>
            <T style={{ color: pencil }}>Organizer</T><T s="small" muted>Board only</T>
          </View>
        </View>
      </Section>
      <Section title="Who it’s for">
        <Input value={name} onChange={setName} placeholder="Their name (only you see this)" autofill={t.newMember} />
      </Section>
      <Section title="How they’ll get it">
        <Choice icon="credit-card" title="Send to their card" tag="Most secure" sub="If they already have a card you know" selected={how === 'card'} onPress={() => setHow('card')} />
        <Choice icon="message-circle" title="Send a link" sub="By text, email or chat · ends in 7 days" selected={how === 'link'} onPress={() => setHow('link')} />
        <Choice icon="maximize" title="Show a QR code" sub="They scan it in person · ends in 15 min" selected={how === 'qr'} onPress={() => setHow('qr')} />
      </Section>
    </Screen>
  );
}

// G2C: send the offer to a card the recipient already has (they accept it in their wallet).
export function G2Card({ go }: { go: (id: string) => void }) {
  const [pick, setPick] = useState(t.known.find((k) => k.name === session.grant.name.trim())?.name || '');
  const send = () => { session.grant = { ...session.grant, name: pick }; go('G3'); };
  return (
    <Screen header={<Header back="Back" onBack={() => go('back')} />} footer={<Button label={pick ? `Send to ${pick.split(' ')[0]}` : 'Choose someone'} onPress={pick ? send : undefined} />}>
      <T s="big">Send to their card</T>
      <T muted>People whose cards you’ve seen in your other communities. The offer goes straight to their wallet, so no one else can use it.</T>
      {t.known.map((k) => (
        <Choice key={k.name} icon="user" title={k.name} sub={k.via} selected={pick === k.name} onPress={() => setPick(k.name)} />
      ))}
      <T s="small" muted>Not here? Go back and send a link instead.</T>
    </Screen>
  );
}

// The phone's own share sheet (drawn by the phone, not the wallet).
function ShareSheet({ onPick, onCancel }: { onPick: () => void; onCancel: () => void }) {
  const apps: { name: string; icon: React.ComponentProps<typeof Feather>['name'] }[] = [
    { name: 'Messages', icon: 'message-circle' }, { name: 'Mail', icon: 'mail' }, { name: 'WhatsApp', icon: 'phone' },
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

// G2: the link is ready; share or copy it right next to the address.
export function G2LinkReady({ go }: { go: (id: string) => void }) {
  const [sharing, setSharing] = useState(false);
  const [copied, setCopied] = useState(false);
  const icon = (name: React.ComponentProps<typeof Feather>['name'], label: string, onPress: () => void) => (
    <Pressable onPress={onPress} accessibilityLabel={label} style={{ alignItems: 'center', gap: 2, paddingHorizontal: 6 }}>
      <Feather name={name} size={20} color={ink} />
      <T s="small">{label}</T>
    </Pressable>
  );
  return (
    <Screen header={<Header back="Back" onBack={() => go('back')} />}
      overlay={sharing ? <ShareSheet onPick={() => { setSharing(false); go('G3'); }} onCancel={() => setSharing(false)} /> : null}
      footer={<Button label="Done" kind={copied ? 'primary' : 'secondary'} onPress={() => go('G3')} />}>
      <T s="big">Your card offer is ready</T>
      <T>Send this link to {who()}. When they open it, they can accept a {t.name} Member card.</T>
      <Box style={{ padding: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <T>{t.offerUrl}</T>
          <T s="small" muted>Works for 1 person · ends {t.offerEnds}</T>
        </View>
        {icon('share', 'Share', () => setSharing(true))}
        {icon(copied ? 'check' : 'copy', copied ? 'Copied' : 'Copy', () => setCopied(true))}
      </Box>
      {copied ? <T s="small">Link copied. Paste it into a message to {who()}.</T> : null}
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
  if (!session.grant.sent) session.grant.sent = true;
  const [menu, setMenu] = useState<Given | null>(null);
  const [, redraw] = useState(0);
  useEffect(() => { emit('task', { id: 'grant-card' }); }, []);
  const how = session.grant.how;
  const title = how === 'card' ? `Sent to ${Who()}’s wallet` : how === 'qr' ? 'Card offer scanned' : 'Card offer sent';
  return (
    <Screen header={<Header back="Card" onBack={() => go('C2T')} />}
      overlay={menu ? <GivenMenu g={menu} go={go} onClose={() => { setMenu(null); redraw((n) => n + 1); }} /> : null}>
      <Notice icon="send" title={title}>
        <T center muted>{Who()} can now accept a {t.name} Member card. You’ll get a message when they do.</T>
      </Notice>
      <Section title="Cards you’ve given">
        <GivenRows onMenu={setMenu} />
      </Section>
      {TEST ? (
        <Box style={{ padding: 14, gap: 6 }}>
          <T s="title">You finished part 2</T>
          <T>Feel free to look around. Press Done, in the upper right corner, when you’re finished.</T>
        </Box>
      ) : <Button label="Back to my card" kind="secondary" onPress={() => go('C2T')} />}
    </Screen>
  );
}

// G4: update a card you gave (it's re-issued; the holder sees the change).
export function G4Update({ go }: { go: (id: string) => void }) {
  const g = givenList().find((x) => x.name === session.target) || t.given[0];
  const [type, setType] = useState(g.type);
  const [renew, setRenew] = useState(false);
  const save = () => { session.given[g.name] = { type, status: renew ? 'Renewed' : 'Updated' }; go('back'); };
  return (
    <Screen header={<Header back="Back" onBack={() => go('back')} />} footer={<Button label="Save changes" onPress={save} />}>
      <T s="big">Update {g.name.split(' ')[0]}’s card</T>
      <PhysicalCard community={t.name} type={type} holder={g.name} granter={`From ${t.holder}`} verifiedBy={t.domain} />
      <Section title="Card type">
        <Choice title="Member" sub="Building updates, meetings and repair requests" selected={type === 'Member'} onPress={() => setType('Member')} />
        <Choice title="Building captain" sub="Member, plus can post building announcements" selected={type === 'Building captain'} onPress={() => setType('Building captain')} />
        <Choice title="Organizer" sub="Only the union’s board can give this card" disabled />
      </Section>
      <Section title="Expiry">
        <Choice icon="refresh-cw" title="Renew for another year" sub="Ends Dec 2027 instead of Jun 2027" selected={renew} onPress={() => setRenew(!renew)} />
      </Section>
      <T s="small" muted>{g.name} will see the change on their card, and in their messages.</T>
    </Screen>
  );
}

// G5: revoke a card you gave.
export function G5Revoke({ go }: { go: (id: string) => void }) {
  const g = givenList().find((x) => x.name === session.target) || t.given[0];
  const [why, setWhy] = useState('');
  const [done, setDone] = useState(false);
  const reasons = ['Moved out of the building', 'Given by mistake', 'Broke the union’s agreements', 'Another reason'];
  if (done) {
    return (
      <Screen header={<Header back="Card" onBack={() => go('C2T')} />}>
        <Notice icon="slash" title={`${g.name.split(' ')[0]}’s card is revoked`}>
          <T center muted>Sites and people who check it will see it’s no longer valid. {g.name.split(' ')[0]} gets a message saying so.</T>
        </Notice>
        <Button label="Back to my card" kind="secondary" onPress={() => go('C2T')} />
      </Screen>
    );
  }
  return (
    <Screen header={<Header back="Back" onBack={() => go('back')} />}
      footer={<>
        <Button label="Revoke card" onPress={why ? () => { session.given[g.name] = { status: 'Revoked' }; setDone(true); } : undefined} />
        <Button label="Keep card" kind="quiet" onPress={() => go('back')} />
      </>}>
      <T s="big">Revoke {g.name.split(' ')[0]}’s card?</T>
      <T muted>Their {t.name} card stops working everywhere: sites won’t let them log in with it, and anyone checking it will see it was revoked. This can’t be undone, but you can give them a new card later.</T>
      <Section title="Why (they’ll see this)">
        {reasons.map((r) => <Choice key={r} title={r} sub="" selected={why === r} onPress={() => setWhy(r)} />)}
      </Section>
    </Screen>
  );
}
