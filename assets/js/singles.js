/* Singles / card database: search by name, set, rarity, number, condition; paging; quantity add-to-cart */
(function () {
  const BD = window.BD, { $, esc, money, game, singles, cart } = BD;
  const PAGE = 25;
  const q0 = BD.params();
  const st = { q: q0.get('q') || '', g: q0.get('game') || '', set: q0.get('set') || '', r: '', c: '', stock: true, sort: 'name', page: 1 };
  const opts = (el, vals) => { el.insertAdjacentHTML('beforeend', vals.map(v => `<option value="${esc(v[0])}">${esc(v[1])}</option>`).join('')); };
  opts($('#sg'), [...new Set(singles.map(s => s.game))].map(k => [k, game(k).full]));
  function refreshSetOptions() {
    const sets = [...new Set(singles.filter(s => !st.g || s.game === st.g).map(s => s.set))].sort();
    $('#ss').innerHTML = '<option value="">All sets</option>'; opts($('#ss'), sets.map(s => [s, s]));
    if (!sets.includes(st.set)) st.set = ''; $('#ss').value = st.set;
    const rar = [...new Set(singles.filter(s => (!st.g || s.game === st.g) && (!st.set || s.set === st.set)).map(s => s.rarity))].sort();
    $('#sr').innerHTML = '<option value="">All rarities</option>'; opts($('#sr'), rar.map(r => [r, r]));
    if (!rar.includes(st.r)) st.r = ''; $('#sr').value = st.r;
  }
  $('#sq').value = st.q; $('#sg').value = st.g;
  refreshSetOptions();

  function render() {
    const terms = st.q.toLowerCase().split(/\s+/).filter(Boolean);
    let res = singles.filter(s => (!st.g || s.game === st.g) && (!st.set || s.set === st.set) && (!st.r || s.rarity === st.r)
      && (!st.c || s.cond === st.c) && (!st.stock || s.qty > 0)
      && terms.every(t => (s.name + ' ' + s.set + ' ' + s.num + ' ' + s.rarity).toLowerCase().includes(t)));
    const sorters = { name: (a, b) => a.name.localeCompare(b.name) || a.price - b.price, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, new: (a, b) => b.id.localeCompare(a.id) };
    res.sort(sorters[st.sort]);
    const pages = Math.max(1, Math.ceil(res.length / PAGE));
    st.page = Math.min(st.page, pages);
    $('#count').textContent = `${res.length} cards · page ${st.page} of ${pages}`;
    $('#empty').hidden = res.length > 0;
    $('#tbl').hidden = !res.length;
    $('#rows').innerHTML = res.slice((st.page - 1) * PAGE, st.page * PAGE).map(s => {
      const g = game(s.game), inCart = cart.qtyOf('single', s.id);
      return `<tr>
        <td><img class="thumb" src="${esc(s.img)}" alt="${esc(s.name)}" loading="lazy"></td>
        <td><b>${esc(s.name)}</b><div class="mono" style="font-size:10px;color:${g.c};text-transform:uppercase;letter-spacing:.05em">${esc(g.label)}</div></td>
        <td>${esc(s.set)}</td><td class="mono" style="font-size:12px">${esc(s.num)}</td>
        <td><span class="rar">${esc(s.rarity)}</span></td>
        <td><b title="${{ NM: 'Near Mint', LP: 'Lightly Played', MP: 'Moderately Played' }[s.cond]}">${s.cond}</b></td>
        <td><b>${money(s.price)}</b></td>
        <td style="color:${s.qty ? (s.qty <= 1 ? '#c93d12' : '#2f7d4f') : '#8a8490'};font-weight:700">${s.qty ? s.qty : 'Sold out'}</td>
        <td>${s.qty ? `<div class="row" style="gap:6px;flex-wrap:nowrap">
            <select class="select" data-q="${s.id}" aria-label="Quantity of ${esc(s.name)}" style="padding:5px 8px">${Array.from({ length: s.qty }, (_, i) => `<option>${i + 1}</option>`).join('')}</select>
            <button class="add${inCart ? ' added' : ''}" data-s="${s.id}">${inCart ? inCart + ' in cart' : 'Add'}</button></div>` : `<a href="sell.html?q=${encodeURIComponent(s.name)}" style="font-size:12px;font-weight:700">Sell us one</a>`}</td>
      </tr>`;
    }).join('');
    $('#pager').innerHTML = pages > 1 ? Array.from({ length: pages }, (_, i) => `<button class="${st.page === i + 1 ? 'on' : ''}" data-p="${i + 1}">${i + 1}</button>`).join('') : '';
  }
  $('#rows').onclick = e => {
    const b = e.target.closest('[data-s]'); if (!b) return;
    const s = BD.singleById[b.dataset.s], n = +$(`[data-q="${s.id}"]`).value;
    cart.add('single', s.id, n);
    BD.toast(`Added ${n} × <b>${esc(s.name)}</b> (${s.cond}) · <a href="cart.html">View cart</a>`);
    render();
  };
  $('#pager').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { st.page = +b.dataset.p; render(); $('#count').scrollIntoView({ behavior: 'smooth', block: 'center' }); } };
  let t;
  $('#sq').oninput = e => { clearTimeout(t); t = setTimeout(() => { st.q = e.target.value; st.page = 1; render(); }, 150); };
  $('#filters').onsubmit = e => e.preventDefault();
  $('#sg').onchange = e => { st.g = e.target.value; st.page = 1; refreshSetOptions(); render(); };
  $('#ss').onchange = e => { st.set = e.target.value; st.page = 1; refreshSetOptions(); render(); };
  $('#sr').onchange = e => { st.r = e.target.value; st.page = 1; render(); };
  $('#sc').onchange = e => { st.c = e.target.value; st.page = 1; render(); };
  $('#instock').onchange = e => { st.stock = e.target.checked; st.page = 1; render(); };
  $('#ssort').onchange = e => { st.sort = e.target.value; render(); };
  render();
})();
