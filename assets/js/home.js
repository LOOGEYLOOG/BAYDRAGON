/* Home page: featured carousel, game chips, new & pre-order grid, events, stores */
(function () {
  const BD = window.BD, { $, esc, money, game, products, productUrl, stockInfo } = BD;

  // ---------- Featured banner ----------
  const FEAT_KEYS = ['Unova Heavy Hitters', 'Delta Reign Build', 'Strongest Warriors [OP-17]', 'Merfolk Regiment', 'Spiritforged', 'Icons 2027', 'Mega Forces Dragonite', 'Dominance Of God Booster Box', 'Darkhold Destiny', 'Ultra Premium Day Collection', 'Ahsha- Special', 'Dueling Mirrors'];
  const FEAT = FEAT_KEYS.map(k => products.find(p => p.name.includes(k) && p.hero) || products.find(p => p.name.includes(k) && p.img)).filter(Boolean);
  const MS = 4800;
  let bn = 0, timer, paused = false;
  const banner = $('#banner');
  const shortName = n => n.replace(/^(Pokémon TCG:?|Magic: the Gathering -|One Piece Card Game:|Riftbound: League of Legends TCG -|Star Wars Unlimited -|\[Cardfight!! Vanguard\])\s*/i, '');

  function tile(p, cls, style) {
    return `<div class="tile ${cls || ''}" style="${style}"><img src="${esc(p.hero || p.img)}" alt="${cls ? esc(p.name) : ''}"></div>`;
  }
  function renderBanner() {
    if (!FEAT.length) { banner.hidden = true; return; }
    const F = FEAT[bn], G = game(F.game), si = stockInfo(F);
    const nx = FEAT[(bn + 1) % FEAT.length], pv = FEAT[(bn - 1 + FEAT.length) % FEAT.length];
    const pre = F.status === 'pre-order';
    $('#bn-glow').style.background = `radial-gradient(ellipse 60% 80% at 72% 50%, ${G.c}cc, transparent 70%), radial-gradient(ellipse 40% 60% at 10% 100%, rgba(232,80,31,.35), transparent 70%)`;
    $('#bn-text').innerHTML = `
      <div class="row" style="gap:10px">
        <span class="mono" style="font-size:11px;letter-spacing:.1em;text-transform:uppercase;padding:5px 10px;border-radius:999px;background:${G.c};color:#fff;font-weight:700">${esc(G.label)}</span>
        <span class="mono" style="font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.7)">${pre ? '◆ Pre‑order now' : F.status === 'just-released' ? '◆ Just released' : '◆ In stock · ships today'}</span>
      </div>
      <h2 class="banner-title">${esc(shortName(F.name))}</h2>
      <div class="row" style="align-items:baseline;gap:14px">
        <span class="banner-price">${money(F.price)}</span>
        <span style="font-size:13px;color:rgba(255,255,255,.65)">${pre && F.rel ? 'Releases ' + BD.fmtDate(F.rel, { day: 'numeric', month: 'long' }) : si.line}</span>
      </div>
      <div class="row" style="margin-top:4px">
        <a class="btn" href="${productUrl(F)}" style="background:#e8501f;box-shadow:0 10px 30px -8px rgba(232,80,31,.8)">${pre ? 'Pre‑order now →' : 'Shop now →'}</a>
        <a class="btn" href="${productUrl(F)}" style="background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.28);font-weight:700">View details</a>
      </div>`;
    const spark = (l, t, d, s) => `<span class="spark" style="left:${l};top:${t};width:${s}px;height:${s}px;box-shadow:0 0 12px 2px ${G.c};animation-delay:${d}s"></span>`;
    $('#bn-stage').innerHTML = `
      <div class="ring" style="border-color:${G.c}"></div>
      ${tile(pv, '', 'width:150px;height:180px;left:6%;top:30%;opacity:.35;transform:rotate(-14deg) scale(.9);filter:blur(1px) saturate(.6)')}
      ${tile(nx, '', 'width:150px;height:180px;right:6%;top:26%;opacity:.45;transform:rotate(12deg) scale(.9);filter:saturate(.7)')}
      <a class="tile-bob" href="${productUrl(F)}" aria-label="${esc(F.name)}">${tile(F, 'tile-main', `box-shadow:0 40px 80px -24px ${G.c},0 0 0 1px rgba(255,255,255,.4),0 0 60px -10px ${G.c}`)}</a>
      ${spark('22%', '18%', 0, 8)}${spark('78%', '14%', .8, 6)}${spark('84%', '70%', 1.4, 9)}${spark('16%', '76%', 2, 6)}${spark('60%', '86%', .4, 5)}`;
    $('#bn-dots').innerHTML = FEAT.map((p, k) => `<button aria-label="${esc(p.name)}" data-k="${k}">${k < bn ? '<span class="done"></span>' : k === bn ? '<span class="prog"></span>' : ''}</button>`).join('');
    $('#bn-count').textContent = String(bn + 1).padStart(2, '0') + ' / ' + String(FEAT.length).padStart(2, '0');
  }
  function go(n) {
    bn = (n + FEAT.length) % FEAT.length; renderBanner();
    clearInterval(timer); timer = setInterval(() => { if (!paused && !document.hidden) go(bn + 1); }, MS);
  }
  $('#bn-prev').onclick = () => go(bn - 1);
  $('#bn-next').onclick = () => go(bn + 1);
  $('#bn-dots').onclick = e => { const b = e.target.closest('[data-k]'); if (b) go(+b.dataset.k); };
  banner.addEventListener('mouseenter', () => { paused = true; banner.classList.add('paused'); });
  banner.addEventListener('mouseleave', () => { paused = false; banner.classList.remove('paused'); go(bn); });
  banner.addEventListener('focusin', () => { paused = true; banner.classList.add('paused'); });
  go(0);

  // ---------- Game chips ----------
  const counts = {};
  products.forEach(p => { counts[p.game] = (counts[p.game] || 0) + 1; });
  $('#game-chips').innerHTML = Object.keys(BD.GAMES).filter(k => counts[k]).map(k => {
    const g = BD.GAMES[k];
    return `<a class="chip" href="shop.html?game=${k}"><span class="diamond" style="background:${g.c}"></span>${esc(g.label)}<small>${counts[k]}</small></a>`;
  }).join('') + `<a class="chip" href="singles.html"><span class="diamond" style="background:#17151a"></span>Singles<small>${BD.singles.length}</small></a>`;

  // ---------- New & pre-order ----------
  const TABS = [['all', 'All'], ['pre-order', 'Pre‑orders'], ['just-released', 'Just released'], ['in-stock', 'In stock']];
  let tab = 'all';
  function renderNew() {
    const list = products.filter(p => tab === 'all' ? p.status === 'pre-order' || p.status === 'just-released' : p.status === tab);
    $('#new-count').textContent = list.length + ' items';
    $('#new-grid').innerHTML = list.slice(0, 14).map(BD.productCard).join('');
    $('#new-tabs').innerHTML = TABS.map(([k, l]) => `<button data-t="${k}" class="${tab === k ? 'on' : ''}" style="padding:7px 13px;border-radius:999px;${tab === k ? 'background:#17151a;color:#fff' : ''}">${l}</button>`).join('');
  }
  $('#new-tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; renderNew(); } };
  renderNew();
  document.addEventListener('bd:cart', renderNew);

  const sale = products.filter(p => p.was || p.tiers);
  if (sale.length) { $('#specials-wrap').hidden = false; $('#specials').innerHTML = sale.slice(0, 7).map(BD.productCard).join(''); }

  // ---------- Events & stores ----------
  $('#ev-list').innerHTML = window.BD_EVENTS.upcoming(4).map(e => window.BD_EVENTS.evRow(e)).join('');
  $('#store-cards').innerHTML = BD.STORES.map(s => BD.storeCard(s)).join('');
})();
