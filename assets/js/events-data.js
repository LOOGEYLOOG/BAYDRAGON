/* Events: weekly schedule + one-off events. Replace with the store's real calendar / event admin feed. */
(function () {
  // Weekly recurring events. day: 0=Sun … 6=Sat
  const WEEKLY = [
    { day: 1, time: '6:00pm', store: 'Botany', game: 'one-piece', title: 'One Piece Weekly Tournament', fee: 10 },
    { day: 2, time: '6:00pm', store: 'Blockhouse Bay', game: 'pokemon', title: 'Pokémon League Night', fee: 5 },
    { day: 3, time: '6:00pm', store: 'Blockhouse Bay', game: 'yugioh', title: 'Yu‑Gi‑Oh! OTS Night', fee: 10 },
    { day: 3, time: '6:30pm', store: 'Botany', game: 'riftbound', title: 'Riftbound Nexus Night', fee: 10 },
    { day: 4, time: '6:00pm', store: 'Botany', game: 'digimon', title: 'Digimon Weekly', fee: 10 },
    { day: 4, time: '6:30pm', store: 'Blockhouse Bay', game: 'other', title: 'Flesh and Blood Armory', fee: 15 },
    { day: 5, time: '6:30pm', store: 'Blockhouse Bay', game: 'magic', title: 'Friday Night Magic — Standard', fee: 10 },
    { day: 5, time: '6:30pm', store: 'Botany', game: 'magic', title: 'Friday Night Magic — Commander', fee: 10 },
    { day: 6, time: '12:00pm', store: 'Botany', game: 'pokemon', title: 'Pokémon League Challenge', fee: 15 },
    { day: 6, time: '1:00pm', store: 'Blockhouse Bay', game: 'gundam', title: 'Gundam Card Game Battle', fee: 10 },
    { day: 0, time: '1:00pm', store: 'Botany', game: 'yugioh', title: 'Yu‑Gi‑Oh! Sunday Locals', fee: 10 },
    { day: 0, time: '12:00pm', store: 'Blockhouse Bay', game: 'vanguard', title: 'Cardfight!! Vanguard Fight Club', fee: 5 },
  ];
  // One-off events (yyyy-mm-dd)
  const SPECIAL = [
    { date: '2026-12-19', time: '11:00am', store: 'Botany', game: 'magic', title: 'Holiday Booster Draft — 36 booster prize pool', fee: 35, cap: 32 },
    { date: '2026-12-20', time: '12:00pm', store: 'Blockhouse Bay', game: 'pokemon', title: 'Mega Evolution Prerelease', fee: 45, cap: 24 },
    { date: '2027-01-10', time: '1:00pm', store: 'Botany', game: 'one-piece', title: 'One Piece OP‑18 Release Event', fee: 30, cap: 32 },
    { date: '2027-01-17', time: '11:00am', store: 'Blockhouse Bay', game: 'magic', title: 'Marvel: Darkhold Destiny Prerelease', fee: 60, cap: 40 },
    { date: '2027-01-18', time: '11:00am', store: 'Botany', game: 'magic', title: 'Marvel: Darkhold Destiny Prerelease', fee: 60, cap: 40 },
    { date: '2027-01-31', time: '11:00am', store: 'Botany', game: 'riftbound', title: 'Riftbound Regional Qualifier', fee: 40, cap: 64 },
  ];
  const pad = n => String(n).padStart(2, '0');
  const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  function eventsBetween(from, to) {
    const out = [];
    for (let d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) {
      const k = key(d);
      WEEKLY.filter(w => w.day === d.getDay()).forEach(w => out.push({ ...w, date: k, id: k + '-' + window.BD.slug(w.title + w.store), cap: 24 }));
      SPECIAL.filter(s => s.date === k).forEach(s => out.push({ ...s, id: k + '-' + window.BD.slug(s.title + s.store), special: true }));
    }
    return out.sort((a, b) => a.date.localeCompare(b.date) || (b.special ? 1 : 0) - (a.special ? 1 : 0));
  }
  function upcoming(n = 4, days = 10) {
    const from = window.BD.today(), to = new Date(from); to.setDate(to.getDate() + days);
    const all = eventsBetween(from, to);
    const specials = all.filter(e => e.special), rest = all.filter(e => !e.special);
    return [...specials, ...rest].slice(0, n).sort((a, b) => a.date.localeCompare(b.date));
  }
  function evRow(e, cta = 'Register') {
    const BD = window.BD, d = BD.parseDate(e.date);
    return `<div class="ev">
      <div class="ev-date"><span>${d.toLocaleDateString('en-NZ', { weekday: 'short' })}</span><b>${d.getDate()}</b></div>
      <div style="display:flex;flex-direction:column;gap:2px;min-width:0"><span class="ev-title">${BD.esc(e.title)}</span><span class="ev-meta">${BD.esc(e.store)} · ${e.time} · ${BD.game(e.game).label} · $${e.fee} entry</span></div>
      <a class="btn-sm" href="events.html?event=${encodeURIComponent(e.id)}">${cta}</a>
    </div>`;
  }
  window.BD_EVENTS = { WEEKLY, SPECIAL, eventsBetween, upcoming, evRow, key };
})();
