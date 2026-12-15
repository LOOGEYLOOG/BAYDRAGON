/* Shop / catalogue: filters (game, type, availability, special, price), sort, search, paging — all reflected in the URL */
(function () {
  const BD = window.BD, { $, $$, esc, GAMES, TYPES, STATUS, DEPTS } = BD;
  const products = BD.catalogue; // full products first, then catalogue listings
  const PAGE = 36;
  const q0 = BD.params();
  const list = v => (v ? v.split(',').filter(Boolean) : []);
  const s = {
    games: list(q0.get('game')), types: list(q0.get('type')), status: q0.get('status') || 'all',
    q: q0.get('q') || '', sale: q0.get('sale') === '1', sort: q0.get('sort') || 'featured',
    min: q0.get('min') || '', max: q0.get('max') || '', shown: PAGE,
    dept: q0.get('dept') || 'all', priced: q0.get('priced') === '1',
  };
  $('#sort').value = s.sort; $('#pmin').value = s.min; $('#pmax').value = s.max;

  function sync() {
    const p = new URLSearchParams();
    if (s.games.length) p.set('game', s.games.join(','));
    if (s.types.length) p.set('type', s.types.join(','));
    if (s.status !== 'all') p.set('status', s.status);
    if (s.q) p.set('q', s.q);
    if (s.sale) p.set('sale', '1');
    if (s.sort !== 'featured') p.set('sort', s.sort);
    if (s.min) p.set('min', s.min);
    if (s.max) p.set('max', s.max);
    if (s.dept !== 'all') p.set('dept', s.dept);
    if (s.priced) p.set('priced', '1');
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
  }
  const terms = () => s.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  function match(p, skip) {
    const hay = (p.name + ' ' + GAMES[p.game]?.label + ' ' + GAMES[p.game]?.full + ' ' + TYPES[p.type] + ' ' + p.id + ' ' + (p.lines || []).join(' ') + ' ' + (p.cards || []).join(' ')).toLowerCase();
    return (skip === 'd' || s.dept === 'all' || p.dept === s.dept)
      && (skip === 'p' || !s.priced || !p.listing)
      && (skip === 'g' || !s.games.length || s.games.includes(p.game))
      && (skip === 't' || !s.types.length || s.types.includes(p.type))
      && (skip === 's' || s.status === 'all' || p.status === s.status)
      && (skip === 'sale' || !s.sale || p.was || p.tiers)
      && (!s.min || (p.price != null && p.price >= +s.min)) && (!s.max || (p.price != null && p.price <= +s.max))
      && terms().every(t => hay.includes(t));
  }
  const set = patch => { Object.assign(s, { shown: PAGE }, patch); render(); };
  const toggle = (key, v) => set({ [key]: s[key].includes(v) ? s[key].filter(x => x !== v) : [...s[key], v] });

  function checks(el, key, entries, skip) {
    el.innerHTML = entries.map(([k, label]) => {
      const n = products.filter(p => match(p, skip) && (key === 'games' ? p.game : p.type) === k).length;
      if (!n && !s[key].includes(k)) return '';
      return `<button class="check${s[key].includes(k) ? ' on' : ''}" data-k="${k}" aria-pressed="${s[key].includes(k)}"><span class="box"></span><span class="lbl">${esc(label)}</span><span class="n">${n}</span></button>`;
    }).join('');
    el.onclick = e => { const b = e.target.closest('[data-k]'); if (b) toggle(key, b.dataset.k); };
  }

  function render() {
    sync();
    // Departments + priced toggle
    $('#dept-tabs').innerHTML = [['all', 'Everything'], ...Object.entries(DEPTS)].map(([k, l]) => {
      const n = products.filter(p => match(p, 'd') && (k === 'all' || p.dept === k)).length;
      return n || k === 'all' ? `<button class="${s.dept === k ? 'on' : ''}" data-k="${k}" aria-pressed="${s.dept === k}">${esc(l)}<small>${n}</small></button>` : '';
    }).join('');
    $('#dept-tabs').onclick = e => { const b = e.target.closest('[data-k]'); if (b) set({ dept: b.dataset.k, games: [] }); };
    $('#f-priced').classList.toggle('on', s.priced);
    $('#f-priced').setAttribute('aria-pressed', s.priced);
    $('#priced-n').textContent = products.filter(p => match(p, 'p') && !p.listing).length;
    // Sidebar
    $('#f-status').innerHTML = [['all', 'All'], ['in-stock', 'In stock'], ['pre-order', 'Pre‑order'], ['just-released', 'Just released']]
      .map(([k, l]) => `<button class="${s.status === k ? 'on' : ''}" data-k="${k}">${l}</button>`).join('');
    $('#f-status').onclick = e => { const b = e.target.closest('[data-k]'); if (b) set({ status: b.dataset.k }); };
    $('#f-sale').classList.toggle('on', s.sale);
    $('#sale-n').textContent = products.filter(p => match(p, 'sale') && (p.was || p.tiers)).length;
    checks($('#f-type'), 'types', Object.entries(TYPES), 't');
    checks($('#f-game'), 'games', Object.entries(GAMES).map(([k, g]) => [k, g.label]), 'g');
    // Chips
    const counts = {}; products.filter(p => match(p, 'g')).forEach(p => { counts[p.game] = (counts[p.game] || 0) + 1; });
    $('#game-chips').innerHTML = Object.keys(GAMES).filter(k => counts[k]).map(k => {
      const on = s.games.length === 1 && s.games[0] === k, g = GAMES[k];
      return `<button class="chip${on ? ' on' : ''}" data-g="${k}"><span class="diamond" style="background:${g.c}"></span>${esc(g.label)}<small>${counts[k]}</small></button>`;
    }).join('');
    // Results
    let res = products.filter(p => match(p));
    const sorters = {
      low: (a, b) => (a.price ?? 1e9) - (b.price ?? 1e9), high: (a, b) => (b.price ?? -1) - (a.price ?? -1), az: (a, b) => a.name.localeCompare(b.name),
      new: (a, b) => (a.status === 'pre-order' ? 0 : 1) - (b.status === 'pre-order' ? 0 : 1) || (a.rel || 0) - (b.rel || 0),
    };
    if (sorters[s.sort]) res = [...res].sort(sorters[s.sort]);
    $('#grid').innerHTML = res.slice(0, s.shown).map(BD.productCard).join('');
    $('#count').textContent = res.length.toLocaleString('en-NZ') + ' items';
    $('#empty').hidden = res.length > 0;
    const more = $('#more');
    more.hidden = res.length <= s.shown;
    more.textContent = `Show more · ${res.length - s.shown} left`;
    const heading = s.sale ? 'Items on special' : s.status === 'pre-order' ? 'Pre‑orders' : s.status === 'just-released' ? 'Just released'
      : s.types.length === 1 ? TYPES[s.types[0]] + (TYPES[s.types[0]].endsWith('s') ? '' : 's')
      : s.games.length === 1 ? GAMES[s.games[0]].full : s.q ? `Results for “${s.q}”` : s.dept !== 'all' ? DEPTS[s.dept] : 'All stock';
    $('#heading').textContent = heading; $('#crumb').textContent = heading;
    document.title = heading + ' | Baydragon NZ';
    // Active chips
    const chips = [
      ...(s.dept !== 'all' ? [['dept', DEPTS[s.dept]]] : []),
      ...(s.priced ? [['priced', 'Priced items only']] : []),
      ...(s.status !== 'all' ? [['status', STATUS[s.status].label]] : []),
      ...(s.sale ? [['sale', 'On special']] : []),
      ...s.types.map(t => ['type:' + t, TYPES[t]]),
      ...s.games.map(g => ['game:' + g, GAMES[g].label]),
      ...(s.min || s.max ? [['price', `$${s.min || 0}–${s.max ? '$' + s.max : 'any'}`]] : []),
      ...(s.q ? [['q', `“${s.q}”`]] : []),
    ];
    $('#active').innerHTML = chips.map(([k, l]) => `<button data-x="${esc(k)}">${esc(l)}</button>`).join('');
  }

  $('#active').onclick = e => {
    const b = e.target.closest('[data-x]'); if (!b) return;
    const [k, v] = b.dataset.x.split(':');
    if (k === 'dept') set({ dept: 'all' });
    else if (k === 'priced') set({ priced: false });
    else if (k === 'status') set({ status: 'all' });
    else if (k === 'sale') set({ sale: false });
    else if (k === 'type') toggle('types', v);
    else if (k === 'game') toggle('games', v);
    else if (k === 'price') { $('#pmin').value = $('#pmax').value = ''; set({ min: '', max: '' }); }
    else if (k === 'q') { const i = $('#site-q'); if (i) i.value = ''; set({ q: '' }); }
  };
  $('#game-chips').onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; const on = s.games.length === 1 && s.games[0] === b.dataset.g; set({ games: on ? [] : [b.dataset.g] }); };
  $('#f-sale').onclick = () => set({ sale: !s.sale });
  $('#f-priced').onclick = () => set({ priced: !s.priced });
  $$('[data-clear]').forEach(b => b.onclick = () => { $('#pmin').value = $('#pmax').value = ''; const i = $('#site-q'); if (i) i.value = ''; set({ games: [], types: [], status: 'all', q: '', sale: false, min: '', max: '', dept: 'all', priced: false }); });
  $('#sort').onchange = e => set({ sort: e.target.value });
  let pt; const price = () => { clearTimeout(pt); pt = setTimeout(() => set({ min: $('#pmin').value, max: $('#pmax').value }), 300); };
  $('#pmin').oninput = price; $('#pmax').oninput = price;
  $('#more').onclick = () => { s.shown += PAGE; render(); };
  $('#ft').onclick = () => $('#filters').classList.toggle('open');
  // Live search from the header box
  const sq = $('#site-q');
  if (sq) {
    sq.closest('form').addEventListener('submit', e => { e.preventDefault(); set({ q: sq.value }); });
    let t; sq.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => set({ q: sq.value }), 180); });
  }
  document.addEventListener('bd:cart', render);
  render();
})();
