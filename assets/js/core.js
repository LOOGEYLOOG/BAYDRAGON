/* Baydragon — shared site code: data helpers, cart, account, header/footer, product cards. */
(function () {
  'use strict';
  const DATA = window.BD_DATA || { products: [], singles: [], legacy: {} };
  const SITE = DATA.site || {}; // logo, payment and social images from the current site

  // ---------- Reference data ----------
  const GAMES = {
    pokemon:     { label: 'Pokémon',      full: 'Pokémon TCG',             c: '#c99700', t: '#fbf1d2', m: 'PKMN', brand: 'The Pokémon Company' },
    magic:       { label: 'Magic',        full: 'Magic: The Gathering',    c: '#e8501f', t: '#fbe7de', m: 'MTG',  brand: 'Wizards of the Coast' },
    yugioh:      { label: 'Yu‑Gi‑Oh!',    full: 'Yu‑Gi‑Oh! TCG',           c: '#8a4dff', t: '#eee5ff', m: 'YGO',  brand: 'Konami' },
    'one-piece': { label: 'One Piece',    full: 'One Piece Card Game',     c: '#d12a3a', t: '#fbe3e5', m: 'ONE\nPIECE', brand: 'Bandai' },
    lorcana:     { label: 'Lorcana',      full: 'Disney Lorcana',          c: '#3f5bd9', t: '#e4e9fb', m: 'LOR',  brand: 'Ravensburger' },
    digimon:     { label: 'Digimon',      full: 'Digimon Card Game',       c: '#1597b3', t: '#dcf1f6', m: 'DGM',  brand: 'Bandai' },
    gundam:      { label: 'Gundam',       full: 'Gundam Card Game',        c: '#3c4a5c', t: '#e6eaef', m: 'GDM',  brand: 'Bandai' },
    riftbound:   { label: 'Riftbound',    full: 'Riftbound: League of Legends TCG', c: '#0f6e8c', t: '#dcecf2', m: 'RIFT', brand: 'Riot Games' },
    'star-wars': { label: 'Star Wars',    full: 'Star Wars Unlimited',     c: '#2b2b33', t: '#e8e7ec', m: 'SWU',  brand: 'Fantasy Flight Games' },
    vanguard:    { label: 'Vanguard',     full: 'Cardfight!! Vanguard',    c: '#b0306a', t: '#f8e1ec', m: 'VGD',  brand: 'Bushiroad' },
    sorcery:     { label: 'Sorcery',      full: 'Sorcery: Contested Realm', c: '#7a5a2e', t: '#f2eadf', m: 'SOR', brand: "Erik's Curiosa" },
    japan:       { label: 'From Japan',   full: 'Japanese imports',        c: '#b5302a', t: '#fae3e1', m: 'JPN' },
    'final-fantasy': { label: 'Final Fantasy', full: 'Final Fantasy TCG',  c: '#2d5a9e', t: '#e2eaf6', m: 'FFTCG', brand: 'Square Enix' },
    'dbs-fusion':  { label: 'DBS Fusion World', full: 'Dragon Ball Super Card Game Fusion World', c: '#d9761a', t: '#fcecdc', m: 'DBS', brand: 'Bandai' },
    'dbs-masters': { label: 'DBS Masters', full: 'Dragon Ball Super Card Game Masters', c: '#c05f12', t: '#fbe8d6', m: 'DBS', brand: 'Bandai' },
    'battle-spirits': { label: 'Battle Spirits', full: 'Battle Spirits Saga', c: '#a3361f', t: '#f8e3dd', m: 'BSS', brand: 'Bandai' },
    shadowverse: { label: 'Shadowverse',  full: 'Shadowverse: Evolve',     c: '#5a4aa8', t: '#e9e6f7', m: 'SVE', brand: 'Bushiroad' },
    ufs:         { label: 'UFS',          full: 'Universal Fighting System', c: '#6a5a2a', t: '#efe9da', m: 'UFS' },
    'vs-system': { label: 'VS System',    full: 'VS System 2PCG',          c: '#8a2b2b', t: '#f4e1e1', m: 'VS' },
    'grand-archive': { label: 'Grand Archive', full: 'Grand Archive TCG',  c: '#3a6b72', t: '#deedef', m: 'GA' },
    'force-of-will': { label: 'Force of Will', full: 'Force of Will TCG',  c: '#7a3f9a', t: '#efe2f5', m: 'FOW' },
    weiss:       { label: 'Weiss Schwarz', full: 'Weiss Schwarz',          c: '#9a2d55', t: '#f6e0e8', m: 'WS', brand: 'Bushiroad' },
    bushiroad:   { label: 'Bushiroad',    full: 'Bushiroad Trading Card Collection', c: '#b0306a', t: '#f8e1ec', m: 'BTCC', brand: 'Bushiroad' },
    keyforge:    { label: 'KeyForge',     full: 'KeyForge',                c: '#3e6a2f', t: '#e3efdf', m: 'KF' },
    fab:         { label: 'Flesh and Blood', full: 'Flesh and Blood TCG',  c: '#8f1d1d', t: '#f5dfdf', m: 'FAB', brand: 'Legend Story Studios' },
    metazoo:     { label: 'MetaZoo',      full: 'MetaZoo TCG',             c: '#4d6b2a', t: '#e6efdc', m: 'MZ' },
    cyberpunk:   { label: 'Cyberpunk',    full: 'Cyberpunk TCG',           c: '#a88b00', t: '#f8f1cf', m: 'CP' },
    naruto:      { label: 'Naruto',       full: 'Naruto Card Game',        c: '#d0661a', t: '#fbe9da', m: 'NRT' },
    sports:      { label: 'Sports',       full: 'Sports Cards',            c: '#2f7d4f', t: '#e0f0e6', m: 'SPRT' },
    'board-games': { label: 'Board games', full: 'Board games',            c: '#2f6b4f', t: '#e0efe6', m: 'BRD' },
    miniatures:  { label: 'Miniatures',   full: 'Miniatures & wargaming',  c: '#4b4a7a', t: '#e7e6f3', m: 'MINI' },
    accessories: { label: 'Accessories',  full: 'Accessories',             c: '#5b5560', t: '#efebe5', m: 'ACC' },
    other:       { label: 'Other',        full: 'Other games',             c: '#9a3f86', t: '#f5e4f1', m: 'TCG' },
  };
  const TYPES = {
    'booster-box': 'Booster Box', 'booster-pack': 'Booster Pack', bundle: 'Bundle / ETB', deck: 'Deck',
    collection: 'Collection / Tin', single: 'Single', accessory: 'Accessory', unsorted: 'Not yet sorted',
  };
  const STATUS = {
    'in-stock': { label: 'In stock', c: '#4a4550' },
    'pre-order': { label: 'Pre‑order', c: '#1580a0' },
    'just-released': { label: 'Just released', c: '#c93d12' },
    'sold-out': { label: 'Sold out', c: '#8a8490' },
    listed: { label: 'Price TBC', c: '#5b5560' },
  };
  const DEPTS = { tcg: 'Trading card games', sports: 'Sports cards', 'board-games': 'Board games', miniatures: 'Miniatures' };
  // Legacy product IDs: CC BB SS NNNNN (category, brand, sub-category, code)
  const LEGACY_CAT = { '01': 'Trading cards & accessories', '06': 'Board games', '08': 'Miniatures', '10': 'Sports cards' };
  const LEGACY_BRAND = { '01': 'magic', '02': 'yugioh', '03': 'final-fantasy', '04': 'dbs-fusion', '05': 'pokemon', '06': 'sorcery', '07': 'vs-system',
    '08': 'battle-spirits', '09': 'shadowverse', '10': 'lorcana', '11': 'ufs', '12': 'one-piece', '14': 'japan', '15': 'dbs-masters',
    '16': 'grand-archive', '17': 'gundam', '18': 'vanguard', '19': 'other', '20': 'star-wars', '21': 'force-of-will', '22': 'weiss',
    '23': 'bushiroad', '24': 'keyforge', '25': 'fab', '26': 'digimon', '27': 'metazoo', '28': 'riftbound', '29': 'cyberpunk', '30': 'naruto',
    '98': 'accessories', '99': 'accessories' };
  const STORES = [
    { key: 'botany', name: 'Botany', addr: 'Unit 41a, 277 Te Irirangi Drive, Flat Bush, Auckland 2019', phone: '09 279 9192', tel: 'tel:+6492799192',
      map: 'https://www.google.com/maps/search/?api=1&query=277+Te+Irirangi+Drive+Flat+Bush+Auckland',
      hours: [['Mon–Thu', '11am – 6pm'], ['Friday', '11am – 10pm'], ['Sat–Sun', '10am – 6pm']],
      photo: 'assets/img/botany-storefront.webp', photoAlt: 'Baydragon storefront at 277 Te Irirangi Drive, Botany' },
  ];
  const SHIPPING = { standard: 6.5, rural: 11.5, cards: 2.5, freeOver: 150 };

  // ---------- Helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => '$' + Number(n).toFixed(2);
  const params = () => new URLSearchParams(location.search);
  const slug = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const parseDate = s => s ? new Date(s + 'T00:00:00') : null;
  const fmtDate = (d, o = { day: 'numeric', month: 'short' }) => d.toLocaleDateString('en-NZ', o);
  const game = k => GAMES[k] || GAMES.other;

  // ---------- Products ----------
  const products = DATA.products.map(p => {
    const total = p.stock.reduce((a, b) => a + b, 0);
    let status = p.status;
    if (status !== 'pre-order' && total === 0) status = 'sold-out';
    return { ...p, total, status, rel: parseDate(p.release) };
  });
  const byId = Object.fromEntries(products.map(p => [p.id, p]));
  const productUrl = p => 'product.html?id=' + encodeURIComponent(p.id);
  const unitPrice = (p, qty = 1) => {
    let price = p.price;
    (p.tiers || []).forEach(([min, tp]) => { if (qty >= min) price = tp; });
    return price;
  };
  const stockInfo = p => {
    if (p.status === 'pre-order') return { line: 'Pre‑order' + (p.rel ? ' · ' + fmtDate(p.rel) : ''), color: '#1580a0' };
    if (p.total === 0) return { line: 'Sold out · backorder available', color: '#8a8490' };
    if (p.total <= 3) return { line: 'Only ' + p.total + ' left', color: '#c93d12' };
    return { line: p.total + ' in stock', color: '#2f7d4f' };
  };
  products.forEach(p => { p.dept = p.game === 'sports' ? 'sports' : 'tcg'; });
  // Catalogue listings: legacy products waiting for price and stock from the database export
  const legacyPathOf = {};
  (DATA.map || []).forEach(([kind, id, sub, path]) => { legacyPathOf[kind === 'item' ? id : id + ':' + sub] = path; });
  const listings = (DATA.listings || []).map(l => ({
    ...l, listing: true, named: !!l.name,
    name: l.name || `${game(l.game).label} ${l.type === 'accessory' ? 'accessory' : 'product'} ${l.id.slice(6)}`,
    status: l.status || 'listed', price: null, total: 0, stock: [0, 0, 0], limit: 0, rel: null, lines: l.lines || [], cards: l.cards || [],
    legacy: legacyPathOf[l.id] || (l.lines && legacyPathOf[l.id + ':' + l.lines[0]]) || '',
  }));
  const listingById = Object.fromEntries(listings.map(l => [l.id, l]));
  const catalogue = [...products, ...listings];
  const singles = DATA.singles.map(s => ({ ...s }));
  const singleById = Object.fromEntries(singles.map(s => [s.id, s]));

  // Images: CDN "_large" may be missing → fall back to "_small" → placeholder
  document.addEventListener('error', e => {
    const t = e.target;
    if (t.tagName !== 'IMG') return;
    if (t.src.includes('_large.jpg') && !t.dataset.fb) { t.dataset.fb = 1; t.src = t.src.replace('_large.jpg', '_small.jpg'); return; }
    if (t.dataset.ph !== undefined) { t.replaceWith(Object.assign(document.createElement('div'), { innerHTML: t.dataset.ph }).firstChild || ''); }
  }, true);

  const placeholder = (g, label, size = 22, style = '') =>
    `<div class="ph" style="border-top-color:${g.c};${style}"><b style="color:${g.c};font-size:${size}px">${esc(g.m)}</b><span>${esc(label)}<br>image coming soon</span></div>`;

  // ---------- Storage ----------
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('bd.' + k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('bd.' + k, JSON.stringify(v)); } catch (e) {} },
  };

  // ---------- Cart ----------
  // line: { kind: 'product'|'single'|'trade', id, qty }
  const cart = {
    lines() { return store.get('cart', []); },
    save(lines) { store.set('cart', lines); document.dispatchEvent(new CustomEvent('bd:cart')); },
    add(kind, id, qty = 1) {
      const lines = this.lines();
      const max = this.max(kind, id);
      const l = lines.find(x => x.kind === kind && x.id === id);
      if (l) l.qty = Math.min(max, l.qty + qty); else lines.push({ kind, id, qty: Math.min(max, qty) });
      this.save(lines);
    },
    setQty(kind, id, qty) {
      let lines = this.lines();
      const l = lines.find(x => x.kind === kind && x.id === id);
      if (!l) return;
      l.qty = Math.min(this.max(kind, id), Math.max(0, qty));
      if (!l.qty) lines = lines.filter(x => x !== l);
      this.save(lines);
    },
    remove(kind, id) { this.save(this.lines().filter(x => !(x.kind === kind && x.id === id))); },
    clear() { this.save([]); },
    max(kind, id) {
      if (kind === 'product') { const p = byId[id]; if (!p) return 0; return p.status === 'pre-order' || p.total === 0 ? p.limit : Math.min(p.limit, p.total); }
      if (kind === 'single') return singleById[id]?.qty || 0;
      if (kind === 'trade') return singleById[id]?.want || 0;
      return 0;
    },
    count() { return this.lines().filter(l => l.kind !== 'trade').reduce((a, l) => a + l.qty, 0); },
    qtyOf(kind, id) { return this.lines().find(x => x.kind === kind && x.id === id)?.qty || 0; },
    detail() {
      return this.lines().map(l => {
        if (l.kind === 'product') {
          const p = byId[l.id]; if (!p) return null;
          const unit = unitPrice(p, l.qty);
          return { ...l, name: p.name, img: p.img, g: game(p.game), unit, total: unit * l.qty, sub: TYPES[p.type] + (p.status === 'pre-order' ? ' · Pre‑order' : p.total === 0 ? ' · Backorder' : ''), url: productUrl(p), pre: p.status === 'pre-order', points: p.price >= 0 };
        }
        const s = singleById[l.id]; if (!s) return null;
        if (l.kind === 'single') return { ...l, name: s.name, img: s.img, g: game(s.game), unit: s.price, total: s.price * l.qty, sub: `${s.set} · ${s.num} · ${s.cond}`, url: 'singles.html?q=' + encodeURIComponent(s.name), card: true };
        return { ...l, name: s.name, img: s.img, g: game(s.game), unit: s.buy, total: s.buy * l.qty, sub: `Trade‑in · ${s.set} · ${s.num} · NM`, url: 'sell.html', trade: true, card: true };
      }).filter(Boolean);
    },
  };

  // ---------- Account (front-end demo; real auth is server-side) ----------
  const account = {
    get() { return store.get('account', null); },
    save(a) { store.set('account', a); document.dispatchEvent(new CustomEvent('bd:account')); },
    signOut() { store.set('account', null); document.dispatchEvent(new CustomEvent('bd:account')); },
  };

  // ---------- Toast ----------
  let toastT;
  function toast(html) {
    let t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = html; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
  }

  // ---------- Product card ----------
  function listingCard(p) {
    const g = game(p.game), st = STATUS[p.status] || STATUS.listed;
    const media = p.img ? `<img src="${esc(p.img)}" alt="${esc(p.named ? p.name + ' – ' + g.full + ' NZ' : '')}" width="400" height="448" loading="lazy" decoding="async" data-ph="${esc(placeholder(g, TYPES[p.type] || 'Product'))}">` : placeholder(g, TYPES[p.type] || 'Product');
    return `<article class="p p-listing">
      <a class="p-img" href="${productUrl(p)}" style="background:${g.t}" tabindex="-1" aria-hidden="true">${media}<span class="tag" style="background:${st.c}">${st.label}</span></a>
      <div class="p-body">
        <span class="p-meta">${esc(g.label)} · ${esc(TYPES[p.type] || 'Product')}</span>
        <h3 class="p-name"><a href="${productUrl(p)}">${esc(p.name)}</a></h3>
        <span class="p-stock mono" style="color:#6b6570">#${esc(p.id)}${p.lines.length ? ' · ' + p.lines.length + ' stock line' + (p.lines.length > 1 ? 's' : '') : ''}${p.cards.length ? ' · ' + p.cards.length + ' single' + (p.cards.length > 1 ? 's' : '') : ''}</span>
      </div>
      <div class="p-foot">
        <span class="p-price" style="font-size:12px;color:#5b5560">Price on request</span>
        <a class="add add-ghost" href="${productUrl(p)}" aria-label="${esc('View ' + p.name)}">View</a>
      </div>
    </article>`;
  }
  function productCard(p) {
    if (p.listing) return listingCard(p);
    const g = game(p.game), si = stockInfo(p), st = STATUS[p.status];
    const inCart = cart.qtyOf('product', p.id);
    const cta = inCart ? 'Added ✓' : p.status === 'pre-order' ? 'Pre‑order' : p.total === 0 ? 'Backorder' : 'Add';
    const alt = `${p.name} – ${g.full} ${TYPES[p.type].toLowerCase()} NZ`;
    const media = p.img
      ? `<img src="${esc(p.img)}" alt="${esc(alt)}" width="400" height="448" loading="lazy" decoding="async" data-ph="${esc(placeholder(g, TYPES[p.type]))}">`
      : placeholder(g, TYPES[p.type]);
    return `<article class="p" itemscope itemtype="https://schema.org/Product">
      <a class="p-img" href="${productUrl(p)}" style="background:${g.t}" tabindex="-1" aria-hidden="true">${media}<span class="tag" style="background:${st.c}">${st.label}</span></a>
      <div class="p-body">
        <span class="p-meta">${esc(g.label)} · ${esc(TYPES[p.type])}</span>
        <h3 class="p-name"><a itemprop="url" href="${productUrl(p)}"><span itemprop="name">${esc(p.name)}</span></a></h3>
        <span class="p-stock" style="color:${si.color}">${si.line}</span>
      </div>
      <div class="p-foot">
        <span class="p-price" itemprop="offers" itemscope itemtype="https://schema.org/Offer"><meta itemprop="priceCurrency" content="NZD"><meta itemprop="price" content="${p.price.toFixed(2)}">${p.was ? `<s>${money(p.was)}</s>` : ''}${money(p.price)}</span>
        <button class="add${inCart ? ' added' : ''}" data-add="${esc(p.id)}" aria-label="${esc(cta + ': ' + p.name)}">${cta}</button>
      </div>
    </article>`;
  }
  // Delegate "Add" buttons anywhere on the page
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    const p = byId[b.dataset.add]; if (!p) return;
    cart.add('product', p.id, 1);
    b.classList.add('added'); b.textContent = 'Added ✓';
    toast(`Added <b>${esc(p.name.slice(0, 48))}</b> · <a href="cart.html">View cart</a>`);
  });

  function storeCard(s, withHours) {
    return `<div class="store">
      ${s.photo ? `<img class="store-photo" src="${s.photo}" alt="${esc(s.photoAlt || s.name)}" loading="lazy">` : '<div class="store-photo">storefront photo</div>'}
      <div class="store-body">
        <div class="store-name">${esc(s.name)}</div>
        <div style="font-size:13px;line-height:1.45;color:#5b5560">${esc(s.addr)}</div>
        <a class="mono" href="${s.tel}" style="font-size:13px">${esc(s.phone)}</a>
        ${withHours ? `<div class="hours">${s.hours.map(([d, h]) => `<span>${d}</span><b style="font-weight:600">${h}</b>`).join('')}</div>` : ''}
        <div class="row" style="gap:6px;margin-top:auto">
          <a class="btn btn-sm" href="${s.map}" target="_blank" rel="noopener">Directions</a>
          <a class="btn btn-sm btn-ghost" href="${s.tel}">Call</a>
        </div>
      </div>
    </div>`;
  }

  // ---------- Header / footer ----------
  const NAV = [
    ['Shop', 'shop.html'], ['Singles', 'singles.html'], ['Pre‑orders', 'shop.html?status=pre-order'],
    ['Sell to us', 'sell.html'], ['Events', 'events.html'], ['Store', 'stores.html'],
  ];
  const TICKER = ['Pre‑orders open: One Piece OP‑20, Gundam, Marvel: Darkhold Destiny', 'Just released: Pokémon Mega Forces tins', 'We ship twice a day, NZ‑wide', 'Trade in your Magic, Yu‑Gi‑Oh! and Pokémon singles', 'Free shipping on orders over $150', 'Earn bonus points on every eligible purchase'];

  function renderChrome() {
    const here = location.pathname.split('/').pop() || 'index.html';
    const acct = account.get();
    const head = document.getElementById('bd-header');
    if (head) {
      head.innerHTML = `
      <a class="sr-only" href="#main">Skip to content</a>
      <div class="ticker" aria-hidden="true"><div class="ticker-run">${[...TICKER, ...TICKER].map(t => `<span>${esc(t)}</span>`).join('')}</div></div>
      <header class="site-header"><div class="wrap">
        <a class="logo" href="index.html" aria-label="Baydragon home">${SITE.logo ? `<img src="${SITE.logo}" alt="Baydragon" height="40" data-ph="${esc('<div class="logo-mark"><span>B</span></div><span class="logo-word">BAYDRAGON</span>')}">` : '<div class="logo-mark"><span>B</span></div><span class="logo-word">BAYDRAGON</span>'}</a>
        <nav class="main-nav" id="main-nav" aria-label="Main">${NAV.map(([l, h]) => `<a href="${h}"${h.split('?')[0] === here && !h.includes('?') ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>
        <form class="search" action="shop.html" role="search">
          <span aria-hidden="true" style="color:#8a8490">⌕</span>
          <label class="sr-only" for="site-q">Search all stock</label>
          <input id="site-q" name="q" type="search" value="${esc(params().get('q') || '')}" placeholder="Search all stock — cards, boxes, sleeves…" autocomplete="off">
          <kbd>/</kbd>
        </form>
        <div class="head-actions">
          <a class="icon-btn" href="account.html">${acct ? esc(acct.name.split(' ')[0]) + ' · ' + (acct.points || 0) + ' pts' : 'Sign in'}</a>
          <a class="icon-btn cart-btn" href="cart.html">Cart <span class="count" id="cart-count">${cart.count()}</span></a>
          <button class="icon-btn menu-toggle" aria-controls="main-nav" aria-expanded="false">Menu</button>
        </div>
      </div></header>`;
      $('.menu-toggle')?.addEventListener('click', e => { const n = $('#main-nav'); n.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', n.classList.contains('open')); });
    }
    const foot = document.getElementById('bd-footer');
    if (foot) {
      foot.innerHTML = `
      <footer class="site-footer">
        <div class="wrap foot-grid" style="padding-left:24px;padding-right:24px">
          <div><h4>Shop</h4><a href="shop.html">All stock</a><a href="shop.html?status=pre-order">Pre‑orders</a><a href="shop.html?status=just-released">Just released</a><a href="singles.html">Singles database</a><a href="shop.html?type=accessory">Accessories</a><a href="shop.html?sale=1">Items on special</a></div>
          <div><h4>Baydragon</h4><a href="sell.html">Sell to Baydragon</a><a href="events.html">Events calendar</a><a href="stores.html">Stores & hours</a><a href="news.html">News</a><a href="account.html">My account & points</a></div>
          <div><h4>Help</h4><a href="help.html">FAQ</a><a href="help.html#shipping">Shipping</a><a href="help.html#payment">Payment options</a><a href="help.html#loyalty">Bonus points & credit</a><a href="policies.html#refunds">Refunds</a><a href="policies.html#terms">Conditions of use</a><a href="policies.html#privacy">Privacy</a><a href="redirects.html">URL redirect map</a></div>
          <div><h4>New stock alerts</h4><p class="muted" style="margin:0 0 10px;font-size:13px;line-height:1.45">Pre‑order openings, restocks and exclusive deals, once a week.</p>
            <form class="news" id="newsletter"><label class="sr-only" for="news-email">Email</label><input class="input" id="news-email" type="email" required placeholder="you@example.com"><button class="btn btn-sm">Join</button></form>
            <p style="margin:12px 0 0"><a class="fb" href="https://www.facebook.com/pages/Baydragon-NZ/217342234950696" rel="noopener" target="_blank">${SITE.facebook ? `<img src="${SITE.facebook}" alt="" width="20" height="20">` : ''}Baydragon on Facebook ↗</a></p></div>
        </div>
        <div class="wrap foot-base">
          ${SITE.logo ? `<img class="foot-logo" src="${SITE.logo}" alt="Baydragon" height="44" data-ph="${esc('<span class="foot-word">BAYDRAGON</span>')}">` : '<span class="foot-word">BAYDRAGON</span>'}
          <div class="pay" aria-label="We accept">${[['Visa', 'visa'], ['Mastercard', 'mastercard'], ['Amex', 'amex'], ['Afterpay', 'afterpay'], ['Laybuy', 'laybuy'], ['Bank transfer', 'bank'], ['Store credit']].map(([x, k]) => k && SITE[k] ? `<a href="help.html#payment" class="pay-logo"><img src="${SITE[k]}" alt="${x}" height="22" data-ph="${esc('<span>' + x + '</span>')}"></a>` : `<span>${x}</span>`).join('')}</div>
          <span style="color:#8a8490;font-size:13px">© BK 2002 Ltd · Prices in NZD incl. GST</span>
        </div>
      </footer>`;
      $('#newsletter')?.addEventListener('submit', e => { e.preventDefault(); e.target.innerHTML = '<span style="font-weight:700;color:#2f7d4f;font-size:13px">Thanks — you\'re on the list.</span>'; });
    }
  }
  document.addEventListener('bd:cart', () => { const c = $('#cart-count'); if (c) c.textContent = cart.count(); });
  window.addEventListener('keydown', e => {
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('#site-q')?.focus(); }
  });
  window.addEventListener('storage', e => { if (e.key === 'bd.cart') document.dispatchEvent(new CustomEvent('bd:cart')); });

  window.BD = { DATA, GAMES, TYPES, STATUS, DEPTS, STORES, SHIPPING, LEGACY_CAT, LEGACY_BRAND, products, byId, singles, singleById,
    listings, listingById, catalogue, legacyPathOf, listingCard,
    $, $$, esc, money, params, slug, today, parseDate, fmtDate, game, productUrl, unitPrice, stockInfo, placeholder,
    store, cart, account, toast, productCard, storeCard, renderChrome };
  renderChrome();
})();
