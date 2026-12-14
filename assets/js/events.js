/* Events calendar: month grid with prev/next, game + store filters, event detail and spot reservation */
(function () {
  const BD = window.BD, E = window.BD_EVENTS, { $, esc, game } = BD;
  const t0 = BD.today();
  let cur = new Date(t0.getFullYear(), t0.getMonth(), 1), gsel = BD.params().get('game') || '', store = '';
  const gamesUsed = [...new Set([...E.WEEKLY, ...E.SPECIAL].map(e => e.game))];
  const regs = () => BD.store.get('eventRegs', {});

  function render() {
    $('#month').textContent = cur.toLocaleDateString('en-NZ', { month: 'long', year: 'numeric' });
    $('#games').innerHTML = [['', 'All games'], ...gamesUsed.map(k => [k, game(k).label === 'Other' ? 'Flesh and Blood' : game(k).label])]
      .map(([k, l]) => `<button class="chip${gsel === k ? ' on' : ''}" data-g="${k}">${k ? `<span class="diamond" style="background:${game(k).c}"></span>` : ''}${esc(l)}</button>`).join('');
    const first = new Date(cur), start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7)); // Monday start
    const last = new Date(cur.getFullYear(), cur.getMonth() + 1, 0), end = new Date(last); end.setDate(last.getDate() + (7 - ((last.getDay() + 6) % 7) - 1));
    const evs = E.eventsBetween(start, end).filter(e => (!gsel || e.game === gsel) && (!store || e.store === store));
    const r = regs();
    let html = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<div class="cal-h">${d}</div>`).join('');
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const k = E.key(d), out = d.getMonth() !== cur.getMonth(), list = evs.filter(e => e.date === k);
      html += `<div class="cal-d${out ? ' out' : ''}${+d === +t0 ? ' today' : ''}${list.length ? '' : ' none'}">
        <b>${d.toLocaleDateString('en-NZ', { weekday: 'short' })} ${d.getDate()}</b>
        ${list.map(e => `<button class="cal-ev" data-e="${e.id}" style="background:${game(e.game).c}${e.special ? ';box-shadow:0 0 0 2px #17151a' : ''}${d < t0 ? ';opacity:.45' : ''}">${r[e.id] ? '✓ ' : ''}${e.time} ${esc(e.title)}<br><span style="font-weight:500;opacity:.85">${esc(e.store)}</span></button>`).join('')}
      </div>`;
    }
    $('#cal').innerHTML = html;
  }
  function open(id) {
    const from = new Date(t0); from.setMonth(from.getMonth() - 1); const to = new Date(t0); to.setMonth(to.getMonth() + 3);
    const e = E.eventsBetween(from, to).find(x => x.id === id); if (!e) return;
    const d = BD.parseDate(e.date), g = game(e.game), r = regs(), taken = 6 + (e.id.length * 7) % Math.max(1, e.cap - 6), past = d < t0;
    $('#detail-wrap').hidden = false;
    $('#detail').innerHTML = `<div class="dark">
        <span class="eyebrow">${esc(g.full)}${e.special ? ' · Special event' : ' · Weekly'}</span>
        <h2 class="h2" style="font-size:30px">${esc(e.title)}</h2>
        <div style="color:#b3adb8;line-height:1.7">${d.toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · ${e.time}<br>Baydragon ${esc(e.store)}<br>Entry $${e.fee} · ${taken} of ${e.cap} spots taken</div>
        <div class="bar" style="background:#2d2a32"><i style="width:${Math.round(taken / e.cap * 100)}%;background:#e8501f"></i></div>
        <span style="color:#b3adb8;font-size:13px">Bring your own deck and sleeves. Decks are checked at registration. Prize support depends on attendance.</span>
      </div>
      <div class="card" style="padding:24px;display:flex;flex-direction:column;gap:12px">
        ${past ? '<b class="h3">This event has finished</b><span class="muted">Results are posted on our Facebook page.</span>'
        : r[e.id] ? `<b class="h3">You're registered ✓</b><span class="muted">See you there, ${esc(r[e.id].name)}. Pay $${e.fee} at the door, or online if you chose that.</span><button class="link-btn" id="unreg" style="align-self:flex-start">Cancel my spot</button>`
        : `<b class="h3">Reserve a spot</b>
          <form id="reg" class="form" style="grid-template-columns:1fr">
            <label class="field">Name<input name="name" required autocomplete="name" value="${esc(BD.account.get()?.name || '')}"></label>
            <label class="field">Email<input name="email" type="email" required autocomplete="email" value="${esc(BD.account.get()?.email || '')}"></label>
            <label class="field">Player ID (optional)<input name="pid" placeholder="Pokémon Player ID, Konami ID, Bandai ID…"></label>
            <button class="btn" style="justify-self:start">Reserve my spot</button>
          </form>`}
        <a href="shop.html?game=${e.game}" style="font-weight:700">Shop ${esc(g.label)} →</a>
      </div>`;
    $('#reg')?.addEventListener('submit', ev => { ev.preventDefault(); const all = regs(); all[e.id] = Object.fromEntries(new FormData(ev.target)); BD.store.set('eventRegs', all); BD.toast('Spot reserved'); open(id); render(); });
    $('#unreg')?.addEventListener('click', () => { const all = regs(); delete all[e.id]; BD.store.set('eventRegs', all); open(id); render(); });
    history.replaceState(null, '', '?event=' + encodeURIComponent(id));
    $('#detail-wrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  $('#cal').onclick = e => { const b = e.target.closest('[data-e]'); if (b) open(b.dataset.e); };
  $('#games').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { gsel = b.dataset.g; render(); } };
  $('#store').onchange = e => { store = e.target.value; render(); };
  $('#prev').onclick = () => { cur.setMonth(cur.getMonth() - 1); render(); };
  $('#nextm').onclick = () => { cur.setMonth(cur.getMonth() + 1); render(); };
  $('#todayb').onclick = () => { cur = new Date(t0.getFullYear(), t0.getMonth(), 1); render(); };
  render();
  const ev = BD.params().get('event');
  if (ev) { const d = BD.parseDate(ev.slice(0, 10)); if (d) { cur = new Date(d.getFullYear(), d.getMonth(), 1); render(); } open(ev); }
})();
