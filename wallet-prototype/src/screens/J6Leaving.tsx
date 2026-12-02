import React from 'react';
import { Screen, T, Notice, Button, Box } from '../kit';
import { community as c, redirect, openSite } from '../data';

export default function J6Leaving({ go }: { go: (id: string) => void }) {
  return (
    <Screen>
      <Notice icon="external-link" title={`Leaving for ${c.name}’s site`} />
      <Box style={{ padding: 14, gap: 4 }}>
        <T s="small" muted>You’ll go to</T>
        <T s="title">{redirect}</T>
        <T s="small" muted>{c.granter}’s invite sends new members here.</T>
      </Box>
      <Button label="Continue" onPress={() => { openSite(c.sites[0]); go('SITE'); }} />
      <Button label="Stay in My Cards" kind="quiet" onPress={() => go('C1')} />
    </Screen>
  );
}
