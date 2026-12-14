/* Trade-in / buylist: cards we want, cash vs credit, per-card and per-set trade-ins added to the cart */
(function () {
  const BD = window.BD, { $, esc, money, game, cart } = BD;
  const CREDIT = 1.2;
  const wanted = BD.singles.filter(s => s.buy && s.want);
  const st = { q: BD.params().get('q') || '', g: '', set: '' };
  $('#bq').value = st.q;
  $('#bg').insertAdjacentHTML('beforeend', [...new Set(wanted.map(s => s.game))].map(k => `<option value="${k}">${esc(game(k).full)}</option>`).join(''));
  function setOptions() {
    const sets = [...new Set(wanted.filter(s => !st.g || s.game === st.g).map(s => s.set))].sort();
    $('#bs').innerHTML = '<option value="">All sets</option>' + sets.map(s => `<option>${esc(s)}</option>`).join('');
    if (!sets.includes(st.set)) st.set = ''; $('#bs').value = st.set;
  }
  setOptions();

  function render() {
    const terms = st.q.toLowerCase().split(/\s+/).filter(Boolean);
    const res = wanted.filter(s => (!st.g || s.game === st.g) && (!st.set || s.set === st.set) && terms.every(t => (s.name + ' ' + s.set + ' ' + s.num).toLowerCase().includes(t)))
      .sort((a, b) => b.buy - a.buy);
    $('#rows').innerHTML = res.map(s => {
      const g = game(s.game), n = cart.qtyOf('trade', s.id);
      return `<tr>
        <td><img class="thumb" src="${esc(s.img)}" alt="${esc(s.name)}" loading="lazy"></td>
        <td><b>${esc(s.name)}</b><div class="mono" style="font-size:10px;color:${g.c};text-transform:uppercase">${esc(g.label)}</div></td>
        <td>${esc(s.set)}</td><td class="mono" style="font-size:12px">${esc(s.num)}</td>
        <td><b>${s.want}</b></td>
        <td><b>${money(s.buy)}</b></td>
        <td style="color:#2f7d4f;font-weight:800">${money(s.buy * CREDIT)}</td>
        <td><div class="row" style="gap:6px;flex-wrap:nowrap">
          <select class="select" data-q="${s.id}" aria-label="How many ${esc(s.name)}" style="padding:5px 8px">${Array.from({ length: s.want }, (_, i) => `<option${i + 1 === (n || 1) ? ' selected' : ''}>${i + 1}</option>`).join('')}</select>
          <button class="add${n ? ' added' : ''}" data-t="${s.id}">${n ? 'Update' : 'Add'}</button>
          ${n ? `<button class="link-btn" data-r="${s.id}" aria-label="Remove ${esc(s.name)} from trade-in">✕</button>` : ''}
        </div></td>
      </tr>`;
    }).join('') || '<tr><td colspan="8" style="text-align:center;padding:30px;color:#6b6570">We\'re not buying any cards that match right now.</td></tr>';
    // Multi-card trade-in from one set
    const bulk = $('#set-bulk');
    bulk.hidden = !st.set;
    if (st.set) bulk.innerHTML = `<button class="btn btn-sm" id="add-set">Add one of every ${esc(st.set)} card we want (${res.length})</button>`;
    // Summary
    const trades = cart.detail().filter(l => l.trade);
    const cash = trades.reduce((a, l) => a + l.total, 0), cards = trades.reduce((a, l) => a + l.qty, 0);
    $('#trade-sum').innerHTML = cards
      ? `<div><b style="font-size:16px">Your trade‑in: ${cards} card${cards > 1 ? 's' : ''}</b><div class="muted" style="font-size:13px">${money(cash)} cash or <b style="color:#2f7d4f">${money(cash * CREDIT)} store credit</b></div></div><a class="btn" href="cart.html">Review trade‑in →</a>`
      : '<span class="muted">Your trade‑in is empty. Add cards from the buylist above.</span>';
  }
  $('#rows').onclick = e => {
    const add = e.target.closest('[data-t]'), rm = e.target.closest('[data-r]');
    if (add) {
      const s = BD.singleById[add.dataset.t], n = +$(`[data-q="${s.id}"]`).value;
      if (cart.qtyOf('trade', s.id)) cart.setQty('trade', s.id, n); else cart.add('trade', s.id, n);
      BD.toast(`Trade‑in: ${n} × <b>${esc(s.name)}</b> · <a href="cart.html">Review</a>`);
    }
    if (rm) cart.remove('trade', rm.dataset.r);
    render();
  };
  $('#set-bulk').onclick = e => {
    if (!e.target.closest('#add-set')) return;
    wanted.filter(s => s.set === st.set && (!st.g || s.game === st.g)).forEach(s => { if (!cart.qtyOf('trade', s.id)) cart.add('trade', s.id, 1); });
    BD.toast(`Added the ${esc(st.set)} cards to your trade‑in`); render();
  };
  let t;
  $('#bq').oninput = e => { clearTimeout(t); t = setTimeout(() => { st.q = e.target.value; render(); }, 150); };
  $('#bg').onchange = e => { st.g = e.target.value; setOptions(); render(); };
  $('#bs').onchange = e => { st.set = e.target.value; render(); };
  $('#list-form').onsubmit = e => { e.preventDefault(); e.target.innerHTML = '<p style="margin:0;font-weight:700;color:#2f7d4f">Thanks! We\'ll email you an offer within one working day.</p>'; };
  render();
})();
