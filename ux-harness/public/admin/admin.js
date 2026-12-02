// Admin pages: make links, list sessions, review one session. Protected by Cloudflare Access.
window.Admin = (() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const when = (ms) => ms ? new Date(ms).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—';
  const dur = (a, b) => (a && b) ? `${Math.max(1, Math.round((b - a) / 60000))} min` : '—';
  const clock = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  async function api(path, opts = {}) {
    const r = await fetch(path, { ...opts, headers: { 'content-type': 'application/json' } });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(body.error || `HTTP ${r.status}`);
    return body;
  }
  // RFC 4180-ish CSV parsing: quoted fields, doubled quotes, commas and newlines inside quotes.
  function parseCSV(text) {
    const rows = []; let row = [], field = '', q = false;
    text = text.replace(/^\uFEFF/, '');
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
        else if (c === '"') q = false;
        else field += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(field); field = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(field); field = '';
        if (row.some((x) => x.trim())) rows.push(row);
        row = [];
      } else field += c;
    }
    row.push(field); if (row.some((x) => x.trim())) rows.push(row);
    return rows;
  }
  const csvCell = (v) => /[",\n\r]/.test(String(v ?? '')) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? '');
  function downloadCSV(name, rows) {
    const blob = new Blob([rows.map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n'], { type: 'text/csv' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
    document.body.appendChild(a); a.click(); a.remove();
  }
  // Map a header row to our fields, accepting a few common spellings.
  const FIELD = { name: 'name', 'full name': 'name', email: 'email', 'email address': 'email', 'e-mail': 'email',
    community: 'community', group: 'community', organization: 'community', org: 'community', note: 'note', notes: 'note' };
  function rowsToPeople(rows) {
    const head = rows[0].map((h) => FIELD[h.trim().toLowerCase()] || null);
    if (!head.includes('name')) throw new Error('The first row needs a "name" column.');
    return rows.slice(1).map((r) => { const p = {}; head.forEach((k, i) => { if (k) p[k] = (r[i] || '').trim(); }); return p; })
      .filter((p) => p.name);
  }

  const copyText = async (t, btn) => { try { await navigator.clipboard.writeText(t); btn.textContent = 'Copied'; setTimeout(() => (btn.textContent = 'Copy'), 1500); } catch { prompt('Copy this link', t); } };

  // Screen IDs from the prototype (App.tsx), for readable timelines.
  const SCREENS = {
    SMS: 'Text message from Jo', J1: 'Invite review', J4: 'Save to your phone', J4E: 'Add to existing wallet', J4S: 'Save (slow)',
    J5: 'You’re in', J5N: 'Notification ask', J6: 'Leaving for the site', J2: 'Couldn’t verify', J3: 'Invite ended', J3F: 'Invite full',
    L1: 'Log in with your card', L2: 'Choose a card', L3: 'No card', L4: 'Logged in', SITE: 'Volunteer shifts site', SITEOK: 'Signed up (part 1 done)',
    C0: 'No cards', C1: 'My Cards', C1S: 'My Cards (search)', C2: 'Card detail', C3: 'Card info & history', C3N: 'Your name on this card',
    C11: 'Someone else’s card', C12: 'Add a resource', M1: 'Messages', M2: 'A message', MU: 'Cards you don’t know', M4: 'Contacts',
    C2T: 'Tenants union card', G1: 'Give a card', G2: 'Card offer link', G2Q: 'Card offer QR code', G3: 'Card offer sent (task 2 done)', G2C: 'Send to their card', G4: 'Update a card they gave', G5: 'Revoke a card they gave', C3T: 'Tenants card lineage', C11R: 'Rosa’s card',
    S1: 'Settings', S2: 'Backup & recovery', S2A: 'Recovery alert', S2C: 'Card may be compromised', S2X: 'Get your cards back', S3: 'Devices & apps', S4: 'Report a bug', S5: 'Notifications',
  };

  const source = (x) => x.open ? '<span class="pill open">Open link</span>' : '<span class="pill">Invited</span>';
  let filter = (() => { try { return localStorage.getItem('uxFilter') || 'all'; } catch { return 'all'; } })();
  const keep = (x) => filter === 'all' || (filter === 'open') === !!x.open;

  async function home() {
    const people = $('people'), list = $('sessionlist');
    const paintFilters = () => $('filters').querySelectorAll('[data-f]').forEach((b) => b.classList.toggle('on', b.dataset.f === filter));
    $('filters').addEventListener('click', (e) => {
      const b = e.target.closest('[data-f]'); if (!b) return;
      filter = b.dataset.f; try { localStorage.setItem('uxFilter', filter); } catch {}
      paintFilters(); load();
    });
    paintFilters();
    async function load() {
      let [ps, ss] = await Promise.all([api('/api/admin/participants'), api('/api/admin/sessions')]);
      ps = ps.filter(keep); ss = ss.filter(keep);
      people.innerHTML = ps.map((p) => `<tr>
        <td><strong>${esc(p.name)}</strong><div class="small muted">${esc(p.email || '')}${p.note ? ` · ${esc(p.note)}` : ''}</div></td>
        <td>${source(p)}</td>
        <td>${esc(p.community === 'Open link' ? '' : p.community || '')}</td>
        <td class="small"><code>${esc(p.link)}</code> <button class="btn btn--outline sm" data-copy="${esc(p.link)}" type="button">Copy</button></td>
        <td>${p.open ? '<span class="small muted">—</span>' : `<label class="sent"><input type="checkbox" data-sent="${esc(p.token)}" ${p.invited_at ? 'checked' : ''}><span class="track"></span><span class="small">${p.invited_at ? when(p.invited_at).replace(/,.*$/, '') : 'Not yet'}</span></label>`}</td>
        <td>${p.last_finished ? '<span class="pill ok">Finished</span>' : p.sessions ? '<span class="pill">Started</span>' : '<span class="pill">Not opened</span>'}</td>
        <td><button class="btn btn--outline sm danger" data-del="${esc(p.token)}" data-name="${esc(p.name)}" type="button">Remove</button></td></tr>`).join('') || '<tr><td colspan="7" class="muted">No one yet.</td></tr>';
      list.innerHTML = ss.map((s) => `<tr>
        <td><strong>${esc(s.name)}</strong><div class="small muted">${esc(s.open ? s.email || '' : s.community || '')}</div></td>
        <td>${source(s)}</td>
        <td>${when(s.started_at)}</td><td>${dur(s.started_at, s.finished_at || s.last_seen_at)}</td>
        <td>${s.task_at ? '<span class="pill ok">Yes</span>' : '<span class="pill">No</span>'}</td>
        <td>${s.task2_at ? '<span class="pill ok">Yes</span>' : '<span class="pill">No</span>'}</td>
        <td>${s.finished_at ? '<span class="pill ok">Yes</span>' : '<span class="pill">Not finished</span>'}</td>
        <td>${esc(s.recording)}</td>
        <td><a href="/admin/session.html?id=${encodeURIComponent(s.id)}">Review →</a></td></tr>`).join('') || '<tr><td colspan="9" class="muted">No sessions yet.</td></tr>';
    }
    // "Invite sent" toggle: on records today's date; off clears it (for accidental clicks).
    people.addEventListener('change', async (e) => {
      const box = e.target.closest('[data-sent]'); if (!box) return;
      const label = box.parentElement.querySelector('.small');
      box.disabled = true;
      try {
        const r = await api(`/api/admin/participants?token=${encodeURIComponent(box.dataset.sent)}`, { method: 'PATCH', body: JSON.stringify({ invited: box.checked }) });
        label.textContent = r.invited_at ? when(r.invited_at).replace(/,.*$/, '') : 'Not yet';
      } catch (err) { box.checked = !box.checked; alert(err.message); }
      box.disabled = false;
    });
    document.addEventListener('click', async (e) => {
      const c = e.target.closest('[data-copy]'); if (c) return copyText(c.dataset.copy, c);
      const d = e.target.closest('[data-del]');
      if (d && confirm(`Remove ${d.dataset.name}? Their link stops working and all their sessions and recordings are deleted. This can’t be undone.`)) {
        await api(`/api/admin/participants?token=${encodeURIComponent(d.dataset.del)}`, { method: 'DELETE' }); load();
      }
    });
    $('make').addEventListener('submit', async (e) => {
      e.preventDefault(); $('makeerr').textContent = '';
      const f = Object.fromEntries(new FormData(e.target));
      try {
        const r = await api('/api/admin/participants', { method: 'POST', body: JSON.stringify(f) });
        $('newlink').innerHTML = `<div class="newlink"><span>Link for <strong>${esc(f.name)}</strong>:</span><code>${esc(r.link)}</code><button class="btn btn--accent sm" data-copy="${esc(r.link)}" type="button">Copy</button></div>`;
        e.target.reset(); load();
      } catch (err) { $('makeerr').textContent = err.message; }
    });
    // CSV upload: preview, then create links one by one, skipping people already invited.
    let pending = [];
    $('csvfile').addEventListener('change', async (e) => {
      $('csverr').textContent = ''; $('csvresult').innerHTML = ''; $('csvgo').hidden = true; pending = [];
      const f = e.target.files[0]; if (!f) return;
      try {
        pending = rowsToPeople(parseCSV(await f.text()));
        const existing = await api('/api/admin/participants');
        const key = (p) => (p.email || '').toLowerCase() || `name:${p.name.toLowerCase()}`;
        const have = new Set(existing.map(key));
        pending.forEach((p) => { p.dup = have.has(key(p)); });
        const fresh = pending.filter((p) => !p.dup).length;
        $('csvpreview').innerHTML = `<table><thead><tr><th>Name</th><th>Email</th><th>Community</th><th>Note</th><th></th></tr></thead><tbody>${
          pending.map((p) => `<tr><td>${esc(p.name)}</td><td>${esc(p.email)}</td><td>${esc(p.community)}</td><td>${esc(p.note)}</td><td>${p.dup ? '<span class="pill">Already invited</span>' : ''}</td></tr>`).join('')
        }</tbody></table>`;
        $('csvgo').textContent = `Make ${fresh} link${fresh === 1 ? '' : 's'}`;
        $('csvgo').hidden = !fresh;
      } catch (err) { $('csverr').textContent = err.message; $('csvpreview').innerHTML = ''; }
    });
    $('csvgo').addEventListener('click', async () => {
      $('csvgo').disabled = true;
      const made = [], failed = [];
      for (const p of pending.filter((x) => !x.dup)) {
        $('csvgo').textContent = `Making links… ${made.length + failed.length + 1}`;
        try { const r = await api('/api/admin/participants', { method: 'POST', body: JSON.stringify(p) }); made.push({ ...p, link: r.link }); }
        catch (err) { failed.push({ ...p, error: err.message }); }
      }
      $('csvgo').hidden = true; $('csvgo').disabled = false; $('csvfile').value = ''; $('csvpreview').innerHTML = ''; pending = [];
      $('csvresult').innerHTML = `<div class="newlink" style="display:block"><p><strong>Made ${made.length} link${made.length === 1 ? '' : 's'}.</strong>${failed.length ? ` <span class="error">${failed.length} failed: ${failed.map((x) => `${esc(x.name)} (${esc(x.error)})`).join(', ')}</span>` : ''}</p>
        <button class="btn btn--accent sm" id="dlmade" type="button">Download these links (CSV)</button></div>`;
      $('dlmade').onclick = () => downloadCSV('test-links.csv', [['name', 'email', 'community', 'note', 'link'], ...made.map((x) => [x.name, x.email, x.community, x.note, x.link])]);
      load();
    });
    $('exportcsv').addEventListener('click', async () => {
      const ps = await api('/api/admin/participants');
      const day = (ms) => ms ? new Date(ms).toISOString().slice(0, 10) : '';
      downloadCSV('all-test-links.csv', [['name', 'email', 'how they came', 'community', 'note', 'link', 'invite sent', 'status'],
        ...ps.map((p) => [p.name, p.email, p.open ? 'open link' : 'invited', p.community === 'Open link' ? '' : p.community, p.note, p.link, day(p.invited_at), p.last_finished ? 'finished' : p.sessions ? 'started' : 'not opened'])]);
    });
    load().catch((e) => { people.innerHTML = `<tr><td colspan="5" class="error">${esc(e.message)}</td></tr>`; });
  }

  async function session() {
    const id = new URLSearchParams(location.search).get('id');
    const d = await api(`/api/admin/sessions/${encodeURIComponent(id)}`);
    const s = d.session, p = d.participant || {};
    document.title = `${p.name} · UX tests`;
    $('who').textContent = `${p.name}${p.community && p.community !== 'Open link' ? ` · ${p.community}` : ''} · ${p.open ? 'Open link' : 'Invited'}`;
    $('meta').textContent = `${when(s.started_at)} · ${dur(s.started_at, s.finished_at || s.last_seen_at)} · shift sign-up: ${s.task_at ? 'yes' : 'no'} · gave a card: ${s.task2_at ? 'yes' : 'no'} · ${s.finished_at ? 'finished' : 'not finished'} · recording: ${s.recording} · ${s.device || ''}`;
    $('answers').innerHTML = d.answers.map((x) => `<dt>${esc(x.q)}</dt><dd>${esc(x.a) || '<span class="muted">—</span>'}</dd>`).join('');
    $('del').onclick = async () => {
      if (!confirm(`Delete this session for ${p.name}? The replay, camera recording and answers are removed for good.`)) return;
      await api(`/api/admin/sessions/${encodeURIComponent(id)}`, { method: 'DELETE' }); location.href = '/admin/';
    };

    const events = await fetch(`/api/admin/sessions/${encodeURIComponent(id)}/events`).then((r) => r.json());
    events.sort((a, b) => a.timestamp - b.timestamp);
    const el = $('player');
    if (events.length < 2) { el.innerHTML = '<p class="muted">No replay was recorded.</p>'; return; }
    const t0 = events[0].timestamp;
    el.innerHTML = '';
    const Player = window.rrwebPlayer.default || window.rrwebPlayer;
    const meta = events.find((e) => e.type === 4)?.data || { width: 390, height: 760 };
    const height = Math.min(720, Math.round((el.clientWidth || 760) * meta.height / meta.width));
    const width = Math.min(el.clientWidth || 760, Math.round(height * meta.width / meta.height) + 200);
    const player = new Player({ target: el, props: { events, width, height, autoPlay: false, showController: true, skipInactive: !d.media /* skipping idle time would keep jumping the video */, mouseTail: { strokeStyle: '#3f7a13' } } });

    window._player = () => player;
    // Timeline from the harness's markers (type 5 = custom event).
    const items = events.filter((e) => e.type === 5).map((e) => {
      const { tag, payload = {} } = e.data;
      const label = tag === 'screen' ? (SCREENS[payload.id] || payload.id)
        : tag === 'task' ? '✓ Signed up for a shift' : tag === 'task2' ? '✓ Gave a card' : tag === 'part2' ? 'Started part 2' : tag === 'part1' ? 'Started part 1' : tag === 'task-reminder' ? 'Looked at the task again' : tag === 'done' ? 'Pressed Done' : tag === 'test' ? 'Prototype opened'
        : tag === 'recording' ? `Camera ${payload.state}${payload.reason === 'participant' ? ' by participant' : ''}` : tag === 'finished' ? 'Sent answers' : tag;
      return { ms: e.timestamp - t0, label, key: tag !== 'screen' };
    });
    $('timeline').innerHTML = items.map((x) => `<li class="${x.key ? 'key' : ''}" data-ms="${x.ms}"><span class="t">${clock(x.ms)}</span><span>${esc(x.label)}</span></li>`).join('') || '<li class="muted">No markers</li>';
    $('timeline').addEventListener('click', (e) => { const li = e.target.closest('li[data-ms]'); if (li) player.goto(Number(li.dataset.ms), false); });

    // Camera + voice, kept in step with the replay.
    if (!d.media) { $('camnote').textContent = 'No camera recording for this session.'; return; }
    $('camnote').textContent = 'Loading the camera recording…';
    // Check the slices: each should be numbered 0, 1, 2… and a few dozen KB.
    const sl = d.media.slices || [];
    const have = new Set(sl.map((x) => x.seq));
    const missing = []; for (let i = 0; i <= (d.media.last_seq ?? -1); i++) if (!have.has(i)) missing.push(i);
    const tiny = sl.filter((x) => x.bytes < 2000).map((x) => x.seq);
    const mins = Math.round(sl.length * 5 / 6) / 10;
    $('camcheck').innerHTML = missing.length || tiny.length
      ? `<span class="error">${sl.length} slices (~${mins} min).${missing.length ? ` Missing slice${missing.length > 1 ? 's' : ''} ${missing.join(', ')} (5 s each) never arrived, so the video jumps there.` : ''}${tiny.length ? ` Nearly empty slice${tiny.length > 1 ? 's' : ''}: ${tiny.join(', ')}.` : ''}</span>`
      : `${sl.length} slices (~${mins} min), none missing.`;
    const blob = await fetch(`/api/admin/sessions/${encodeURIComponent(id)}/media`).then((r) => r.blob());
    const cam = $('cam');
    cam.src = URL.createObjectURL(blob); cam.hidden = false;
    const ext = (d.media.mime || '').includes('mp4') ? 'mp4' : 'webm';
    Object.assign($('camdl'), { href: cam.src, download: `${(p.name || 'session').replace(/[^\w-]+/g, '-')}-${new Date(s.started_at).toISOString().slice(0, 10)}.${ext}`, hidden: false });
    $('camnote').textContent = 'The video follows the replay. Use the replay’s controls to play, pause and jump.';
    const offset = (t0 - d.media.start_ms) / 1000; // replay time 0 = this many seconds into the video
    let replayMs = 0;
    const want = () => Math.max(0, offset + replayMs / 1000);
    player.addEventListener('ui-update-current-time', (e) => {
      replayMs = e.payload;
      // Only correct real drift while playing; constant small seeks make the video stutter.
      if (!cam.paused && Math.abs(cam.currentTime - want()) > 1.5) cam.currentTime = want();
    });
    player.addEventListener('ui-update-player-state', (e) => {
      if (e.payload === 'playing') { cam.currentTime = want(); cam.play().catch(() => {}); } else cam.pause();
    });
  }

  window._player = () => null;
  return { home, session: () => session().catch((e) => { document.querySelector('.wrap').insertAdjacentHTML('afterbegin', `<p class="error">${esc(e.message)}</p>`); }) };
})();
