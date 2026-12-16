/* URL redirect map: every discovered legacy URL → its page on the new site, with CSV export */
(function () {
  const BD = window.BD, { $, esc, game } = BD;
  const SITE = 'https://www.baydragon.co.nz';
  const PER = 50;
  const KIND = { item: ['Product', '#f1ede8', '#3d3842'], line: ['Stock line', '#dcecf2', '#0b5670'], card: ['Single', '#eee5ff', '#5a2fc0'] };
  const rows = (BD.DATA.map || []).map(([kind, id, sub, path]) => {
    const full = BD.byId[id], l = BD.listingById[id], item = full || l;
    const to = 'product.html?id=' + id + (kind === 'line' ? '&line=' + sub : kind === 'card' ? '&card=' + sub : '');
    const named = !!(full || (l && l.named));
    const g = game(item ? item.game : 'other');
    return { kind, id, sub, path, to, named, name: named ? item.name : '', game: g.label };
  });
  const s = { kind: 'all', q: '', missing: false, page: 0 };

  function filtered(skipKind) {
    const q = s.q.trim().toLowerCase();
    return rows.filter(r => (skipKind || s.kind === 'all' || r.kind === s.kind) && (!s.missing || !r.named)
      && (!q || (r.id + ' ' + r.sub + ' ' + r.game + ' ' + r.path + ' ' + r.to + ' ' + r.name).toLowerCase().includes(q)));
  }
  function render() {
    const base = filtered(true), list = filtered(false);
    const pages = Math.max(1, Math.ceil(list.length / PER)); s.page = Math.min(s.page, pages - 1);
    const named = rows.filter(r => r.named).length;
    $('#stats').innerHTML = [['URLs in the discovered list', rows.length, '#17151a'], ['Open a full product page', rows.filter(r => BD.byId[r.id]).length, '#256640'],
      ['Open a catalogue listing', rows.filter(r => !BD.byId[r.id]).length, '#0b5670'], ['Still need a product name', rows.length - named, '#8a5a00']]
      .map(([k, v, c]) => `<div class="card" style="padding:14px 16px"><div style="font-weight:900;font-size:28px;letter-spacing:-.02em;color:${c}">${v.toLocaleString('en-NZ')}</div><div class="muted" style="font-size:12px">${k}</div></div>`).join('');
    $('#kinds').innerHTML = [['all', 'All'], ['item', 'Products'], ['line', 'Stock lines'], ['card', 'Singles']].map(([k, label]) =>
      `<button class="${s.kind === k ? 'on' : ''}" data-k="${k}" aria-pressed="${s.kind === k}">${label}<small>${(k === 'all' ? base : base.filter(r => r.kind === k)).length}</small></button>`).join('');
    $('#rows').innerHTML = list.slice(s.page * PER, s.page * PER + PER).map(r => `<tr>
      <td><span class="tag" style="background:${KIND[r.kind][1]};color:${KIND[r.kind][2]}">${KIND[r.kind][0]}</span></td>
      <td class="u">${esc(r.id)}${r.sub ? ' / ' + esc(r.sub) : ''}</td>
      <td style="font-weight:600">${esc(r.game)}</td>
      <td class="u muted">${esc(r.path)}</td>
      <td class="u"><a href="${esc(r.to)}">/${esc(r.to)}</a></td>
      <td style="${r.named ? '' : 'color:#8a5a00;font-weight:700'}">${r.named ? esc(r.name) : 'Needs name'}</td></tr>`).join('');
    $('#range').textContent = list.length ? `Showing ${s.page * PER + 1}–${Math.min(list.length, s.page * PER + PER)} of ${list.length.toLocaleString('en-NZ')}` : 'No rows match';
    $('#page').textContent = (s.page + 1) + ' / ' + pages;
    $('#dl').textContent = 'Download CSV · ' + list.length.toLocaleString('en-NZ') + ' rows';
    $('#f-missing').classList.toggle('on', s.missing);
  }
  $('#kinds').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { s.kind = b.dataset.k; s.page = 0; render(); } };
  $('#missing').onchange = e => { s.missing = e.target.checked; s.page = 0; render(); };
  let t; $('#mq').oninput = e => { clearTimeout(t); t = setTimeout(() => { s.q = e.target.value; s.page = 0; render(); }, 150); };
  $('#prev').onclick = () => { s.page = Math.max(0, s.page - 1); render(); };
  $('#next').onclick = () => { s.page++; render(); };
  $('#dl').onclick = () => {
    const q = v => '"' + String(v).replace(/"/g, '""') + '"';
    const head = 'URL type,Old URL,New URL,Product ID,Stock-line or card ID,Game,Product name';
    const body = filtered(false).map(r => [KIND[r.kind][0], SITE + r.path, SITE + '/' + r.to, r.id, r.sub, r.game, r.name].map(q).join(','));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + [head, ...body].join('\r\n')], { type: 'text/csv' }));
    a.download = 'baydragon-redirect-map.csv'; document.body.appendChild(a); a.click(); a.remove();
  };
  render();
})();
