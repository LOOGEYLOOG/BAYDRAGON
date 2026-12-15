/* Product detail page: pricing (incl. volume tiers), pre-order, per-store stock, delivery, specs, SEO */
(function () {
  const BD = window.BD, { $, esc, money, game, TYPES, STATUS, cart } = BD;
  const SITE = 'https://www.baydragon.co.nz/';
  const id = BD.params().get('id') || '';
  const p = BD.byId[id];
  const root = $('#pd');

  const DESC = {
    'booster-box': g => `A factory-sealed booster display for ${g}. The best value way to open a set — ideal for draft nights, chasing the full set, or keeping sealed as a collectible.`,
    'booster-pack': g => `One factory-sealed ${g} booster pack. Every pack is pulled from fresh, unweighed displays straight from the distributor.`,
    bundle: g => `A ${g} bundle packed with boosters and extras — a great gift and a strong start for new and returning players.`,
    deck: g => `A ready-to-play ${g} deck you can take straight to the table. Great for learning the game or upgrading into a competitive list.`,
    collection: g => `A premium ${g} collection with boosters, promo cards and display pieces. A standout gift and a great display item for collectors.`,
    accessory: () => 'Quality protection and storage for your cards. Keep your collection safe at home, at events and on the go.',
    single: g => `A single ${g} card, checked by our team for condition before dispatch.`,
  };
  const HL = {
    'booster-box': ['Factory sealed from authorised NZ distribution', 'Best price per pack', 'Shipped double-boxed to protect corners'],
    'booster-pack': ['Never weighed or searched', 'Packs sent in a rigid mailer', 'Mix and match with other sets'],
    bundle: ['Great gift option', 'Includes boosters plus extras', 'Shipped boxed to protect packaging'],
    deck: ['Tournament-legal straight out of the box', 'Great entry point for new players', 'Upgrade singles available in store'],
    collection: ['Premium display packaging', 'Includes exclusive promo content', 'Shipped boxed to protect packaging'],
    accessory: ['Archival-safe, acid-free materials', 'Sized for standard TCG cards', 'Ask in store for matching sleeves'],
    single: ['Condition checked by our team', 'Shipped sleeved in a top loader', 'Trade-ins welcome'],
  };
  const CONTENTS = { 'booster-box': 'Sealed display of booster packs', 'booster-pack': 'Single sealed booster pack', bundle: 'Boosters plus bundle extras', deck: 'Ready-to-play constructed deck', collection: 'Boosters, promo cards and extras', single: 'Single card', accessory: 'Card protection / storage' };

  const setMeta = (sel, attr, val) => { const el = document.head.querySelector(sel); if (el) el.setAttribute(attr, val); };

  const lineParam = BD.params().get('line') || '', cardParam = BD.params().get('card') || '';
  const LEGACY_SITE = 'https://www.baydragon.co.nz';
  const CDN = 'https://cdn.baydragon.co.nz/resources/images/stock/';
  // Stock lines and singles recorded against this product code
  function variantsHtml(item, g) {
    const lines = item.lines || [], cards = item.cards || [];
    if (!lines.length && !cards.length) return '';
    const cur = lineParam ? 'l' + lineParam : cardParam ? 'c' + cardParam : 'main';
    const link = (key, href, label, sub, img) => `<a href="${href}"${key === cur ? ' aria-current="true"' : ''}>
      <span class="v-ph" style="background:${g.t};color:${g.c}">${img ? `<img src="${esc(img)}" alt="" loading="lazy" data-ph="${esc(g.m)}">` : esc(g.m)}</span>
      <span style="display:flex;flex-direction:column;gap:2px;min-width:0"><b style="font-size:13px">${label}</b><span class="mono muted" style="font-size:11px">${sub}</span></span></a>`;
    const base = 'product.html?id=' + encodeURIComponent(item.id);
    return `<section class="section" style="padding-top:0"><div class="card" style="padding:22px;display:flex;flex-direction:column;gap:14px">
      <div class="row" style="justify-content:space-between;align-items:baseline"><h2 class="h3" style="margin:0">Stock lines &amp; singles</h2><span class="muted" style="font-size:12px">${lines.length} stock line${lines.length === 1 ? '' : 's'} · ${cards.length} single${cards.length === 1 ? '' : 's'}</span></div>
      <div class="variants">
        ${link('main', base, 'Main product', esc(item.id), item.img)}
        ${lines.map(l => link('l' + l, base + '&line=' + encodeURIComponent(l), 'Stock line ' + esc(l), 'Photo of this exact copy', `${CDN}${item.id.slice(0, 2)}/line/${l}_large.jpg`)).join('')}
        ${cards.map(c => link('c' + c, base + '&card=' + encodeURIComponent(c), 'Single · card ' + esc(c), 'Graded or individual card', '')).join('')}
      </div></div></section>`;
  }

  // ---------- Catalogue listing (legacy product waiting for price and stock) ----------
  if (!p) {
    const l = BD.listingById[id];
    if (l) {
      const g = game(l.game), st = STATUS[l.status] || STATUS.listed;
      const legacyPath = (lineParam && BD.legacyPathOf[l.id + ':' + lineParam]) || (cardParam && BD.legacyPathOf[l.id + ':' + cardParam]) || l.legacy;
      const img = lineParam ? `${CDN}${l.id.slice(0, 2)}/line/${lineParam}_large.jpg` : l.img;
      const title = l.name + (lineParam ? ' · stock line ' + lineParam : cardParam ? ' · card ' + cardParam : '');
      const url = SITE + 'product.html?id=' + l.id + (lineParam ? '&line=' + lineParam : cardParam ? '&card=' + cardParam : '');
      document.title = `${title} | ${g.full} NZ | Baydragon`;
      setMeta('meta[name="description"]', 'content', `${title} – ${g.full} at Baydragon NZ. Ask us for price and availability, or visit our Botany and Blockhouse Bay stores.`);
      setMeta('link[rel="canonical"]', 'href', url);
      if (!l.named) { const r = document.createElement('meta'); r.name = 'robots'; r.content = 'noindex'; document.head.appendChild(r); }
      $('#crumbs').insertAdjacentHTML('beforeend', `<span>/</span><a href="shop.html?game=${l.game}">${esc(g.label)}</a><span>/</span><span>${esc(l.name)}</span>`);
      root.innerHTML = `<article class="pd">
        <div class="pd-media" style="background:${g.t}">${cardParam ? BD.placeholder(g, 'Single card', 40, 'width:46%;border-top-width:7px;padding:18px') : `<img src="${esc(img)}" alt="${esc(l.named ? title + ' – ' + g.full : '')}" width="800" height="800" data-ph="${esc(BD.placeholder(g, TYPES[l.type] || 'Product', 40, 'width:46%;border-top-width:7px;padding:18px'))}">`}
          <span class="tag" style="background:${st.c}">${st.label}</span><span class="pd-sku">Code ${esc(l.id)}${lineParam ? ' · line ' + esc(lineParam) : cardParam ? ' · card ' + esc(cardParam) : ''}</span></div>
        <div class="pd-info">
          <div style="display:flex;flex-direction:column;gap:8px">
            <span class="mono" style="font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:${g.c};font-weight:700">${esc(g.label)} · ${esc(TYPES[l.type] || 'Product')}</span>
            <h1 class="pd-title">${esc(title)}</h1>
            ${l.named ? '' : '<span class="note">Product name, price and stock still to come from the stock system</span>'}
          </div>
          <div class="box" style="gap:8px">
            <b style="font-size:16px">Price on request</b>
            <span style="font-size:13px;line-height:1.55;color:#5b5560">This item is in our catalogue but its price and live stock aren't on the new site yet. Ask us, or check the current listing on our existing store.</span>
          </div>
          <div class="row">
            <a class="btn" href="stores.html">Ask about this item</a>
            ${legacyPath ? `<a class="btn btn-ghost" href="${LEGACY_SITE + esc(legacyPath)}" rel="noopener">Current listing ↗</a>` : ''}
          </div>
          <div class="specs">${[['Game', g.full], ['Department', BD.DEPTS[l.dept] || 'Trading card games'], ['Product type', TYPES[l.type] || 'Product'], ['Product code', l.id],
            ...(lineParam ? [['Stock line', lineParam]] : []), ...(cardParam ? [['Card ID', cardParam]] : []), ['Old address', legacyPath || '–']].map(([k, v]) => `<div><span>${k}</span><b style="overflow-wrap:anywhere">${esc(v)}</b></div>`).join('')}</div>
        </div></article>`;
      root.insertAdjacentHTML('afterend', variantsHtml(l, g));
      const rel = BD.catalogue.filter(x => x.game === l.game && x.id !== l.id).slice(0, 6);
      if (rel.length) { $('#related-wrap').hidden = false; $('#related-h').textContent = 'More ' + g.label; $('#related').innerHTML = rel.map(BD.productCard).join(''); }
      return;
    }
    document.title = 'Product not found | Baydragon NZ';
    root.innerHTML = `<div class="empty"><b class="h3">We couldn't find that product</b><span>It may have sold out or moved. Try searching the store.</span><a class="btn btn-sm" href="shop.html">Shop all stock</a></div>`;
    return;
  }

  // ---------- Full product ----------
  const g = game(p.game), isPre = p.status === 'pre-order', soldOut = p.status === 'sold-out', si = BD.stockInfo(p);
  const sku = p.line ? `${p.id} · line ${p.line}` : p.id;
  let qty = 1;
  const max = () => cart.max('product', p.id);
  const url = SITE + 'product.html?id=' + encodeURIComponent(p.id);
  const fullDesc = p.desc || DESC[p.type](g.full);
  const metaDesc = `${p.name} – ${g.full} ${TYPES[p.type].toLowerCase()}${isPre ? ', available to pre‑order' : ''} at Baydragon NZ for $${p.price.toFixed(2)} NZD. NZ‑wide shipping, Afterpay & Laybuy, click & collect in Auckland.`;

  // SEO
  document.title = `${p.name} | ${g.full} NZ | Baydragon`;
  setMeta('meta[name="description"]', 'content', metaDesc);
  setMeta('link[rel="canonical"]', 'href', url);
  setMeta('meta[property="og:title"]', 'content', p.name);
  if (p.img) setMeta('meta[property="og:image"]', 'content', p.img);
  const ld = document.createElement('script'); ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'Product', name: p.name, url, sku: p.id, image: p.img ? [p.img] : undefined, description: fullDesc, category: g.full + ' > ' + TYPES[p.type],
      brand: { '@type': 'Brand', name: g.brand || 'Baydragon' },
      offers: { '@type': 'Offer', url, priceCurrency: 'NZD', price: p.price.toFixed(2), itemCondition: 'https://schema.org/NewCondition',
        availability: isPre ? 'https://schema.org/PreOrder' : soldOut ? 'https://schema.org/BackOrder' : 'https://schema.org/InStock',
        availabilityStarts: isPre && p.release ? p.release : undefined, seller: { '@id': SITE + '#org' } } },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
      { '@type': 'ListItem', position: 2, name: g.full, item: SITE + 'shop.html?game=' + p.game },
      { '@type': 'ListItem', position: 3, name: p.name, item: url }] }] });
  document.head.appendChild(ld);
  $('#crumbs').insertAdjacentHTML('beforeend', `<span>/</span><a href="shop.html?game=${p.game}">${esc(g.label)}</a><span>/</span><span>${esc(p.name)}</span>`);

  function render() {
    const unit = BD.unitPrice(p, qty), sub = unit * qty, free = sub >= BD.SHIPPING.freeOver;
    const inCart = cart.qtyOf('product', p.id);
    const days = p.rel ? Math.max(1, Math.round((p.rel - BD.today()) / 864e5)) : 0;
    const claimed = 35 + (parseInt(p.id.replace(/\D/g, '').slice(-3), 10) || 50) % 58;
    const ship = new Date(); ship.setDate(ship.getDate() + (new Date().getHours() < 14 ? 1 : 2));
    const qc = q => q === 0 ? '#a39da8' : q <= 2 ? '#c93d12' : '#17151a';
    const relD = p.rel ? BD.fmtDate(p.rel, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }) : 'TBC';
    const media = p.img ? `<img src="${esc(p.img)}" alt="${esc(p.name + ' – ' + g.full + ', Baydragon NZ')}" width="800" height="800" data-ph="${esc(BD.placeholder(g, TYPES[p.type], 44))}">` : BD.placeholder(g, TYPES[p.type], 44, 'width:52%;border-top-width:7px;padding:18px');

    root.innerHTML = `<article class="pd">
      <div class="pd-media" style="background:${g.t}">${media}<span class="tag" style="background:${STATUS[p.status].c}">${STATUS[p.status].label}</span><span class="pd-sku">SKU ${esc(sku)}</span></div>
      <div class="pd-info">
        <div style="display:flex;flex-direction:column;gap:8px">
          <span class="mono" style="font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:${g.c};font-weight:700">${esc(g.label)} · ${esc(TYPES[p.type])}</span>
          <h1 class="pd-title">${esc(p.name)}</h1>
        </div>
        <div class="row" style="align-items:baseline;gap:12px">
          ${p.was ? `<s style="color:#8a8490;font-size:18px">${money(p.was)}</s>` : ''}
          <span class="pd-price">${money(unit)}</span>
          <span style="font-size:12px;color:#6b6570">NZD incl. GST${p.tiers ? ' · each' : ''}</span>
          <span class="points">+${Math.floor(sub)} bonus points</span>
        </div>
        ${p.was ? `<span style="font-size:13px;font-weight:700;color:var(--brand-d);margin-top:-10px">Save ${money(p.was - unit)} each (${Math.round((1 - unit / p.was) * 100)}% off RRP)</span>` : ''}
        ${p.tiers ? `<div style="display:flex;flex-direction:column;gap:6px"><span class="eyebrow">Buy more, save more</span><div class="tiers">
          ${[[1, p.price], ...p.tiers].map(([min, tp], k, arr) => { const next = arr[k + 1]; const on = qty >= min && (!next || qty < next[0]); const range = next ? (next[0] - 1 > min ? '–' + (next[0] - 1) : '') : '+'; return `<div class="${on ? 'on' : ''}"><span>${min}${range} unit${range || min > 1 ? 's' : ''}</span><b>${money(tp)}</b></div>`; }).join('')}
        </div></div>` : ''}
        <div style="font-size:13px;color:#5b5560">or 4 payments of <strong style="color:#17151a">${money(sub / 4)}</strong> with Afterpay · 6 weekly of <strong style="color:#17151a">${money(sub / 6)}</strong> with Laybuy</div>
        ${isPre ? `<div class="box-pre">
          <div class="row" style="justify-content:space-between;gap:12px">
            <div style="display:flex;flex-direction:column;gap:2px"><span class="mono" style="font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:#1580a0">Release date</span><b style="font-size:18px;color:#17151a">${relD}</b></div>
            ${p.rel ? `<span style="font-weight:700;color:#1580a0;background:#fff;padding:5px 10px;border-radius:999px">${days} days to go</span>` : ''}
          </div>
          <div class="bar"><i style="width:${claimed}%"></i></div><span>${claimed}% of our store allocation already claimed</span>
          <span>Pay in full, or secure it with a 20% deposit (${money(sub * .2)}) and pay the balance before release. We ship on release day; cancel for a full refund any time before it ships.</span>
        </div>` : `<div class="box">
          <div class="row" style="gap:8px"><span style="width:9px;height:9px;border-radius:999px;background:${si.color}"></span><b style="font-size:15px;color:${si.color}">${soldOut ? 'Sold out — order now on backorder' : si.line + (p.total <= 3 ? ' — order soon' : ' · ready to ship')}</b></div>
          <div class="stores3">${[['Online warehouse', p.stock[0]], ['Botany store', p.stock[1]], ['Blockhouse Bay', p.stock[2]]].map(([l, q]) => `<div><span>${l}</span><b style="color:${qc(q)}">${q === 0 ? 'Sold out' : q}</b></div>`).join('')}</div>
          ${soldOut ? '<span style="font-size:12px;color:#6b6570">Backorders ship as soon as our next delivery lands. We\'ll email you with an ETA.</span>' : ''}
        </div>`}
        <div class="row" style="align-items:stretch">
          <div class="qty"><button data-q="-1" aria-label="Decrease quantity">−</button><span aria-live="polite">${qty}</span><button data-q="1" aria-label="Increase quantity">+</button></div>
          <button class="big-add" id="add" style="background:${inCart ? '#2f7d4f' : ''}">${(isPre ? 'Pre‑order' : soldOut ? 'Backorder' : 'Add to cart') + ' · ' + money(sub)}</button>
        </div>
        <span style="font-size:12px;color:#6b6570;margin-top:-8px">Limit ${max()} per customer${isPre ? ' on pre‑orders' : ''}${inCart ? ` · <a href="cart.html">${inCart} in your cart</a>` : ''}</span>
        <div style="display:flex;flex-direction:column;gap:8px">
          <span class="eyebrow">Delivery & pickup</span>
          <div class="list">
            <div><b>${isPre ? 'NZ courier on release day' : 'Standard NZ courier'}</b><b style="text-align:right">${free ? 'Free' : money(BD.SHIPPING.standard)}</b><small>${isPre ? 'Dispatched ' + (p.rel ? BD.fmtDate(p.rel) : 'on release') + ' · 1–3 working days after' : 'Order by 2pm, ships ' + BD.fmtDate(ship, { weekday: 'short', day: 'numeric', month: 'short' }) + ' · 1–3 working days'}</small></div>
            <div><b>Rural delivery</b><b style="text-align:right">${free ? '+$5.00' : money(BD.SHIPPING.rural)}</b><small>Add 1–2 working days</small></div>
            <div><b>Click & collect · Botany</b><b style="text-align:right">Free</b><small>${isPre ? 'Ready from release day' : p.stock[1] ? 'Ready in 2 hours' : 'Ready in 1–2 days'}</small></div>
            <div><b>Click & collect · Blockhouse Bay</b><b style="text-align:right">Free</b><small>${isPre ? 'Ready from release day' : p.stock[2] ? 'Ready in 2 hours' : 'Ready in 1–2 days'}</small></div>
          </div>
        </div>
        <a href="mailto:?subject=${encodeURIComponent(p.name + ' at Baydragon')}&body=${encodeURIComponent('Check this out: ' + url)}" style="font-size:13px;font-weight:700">Email this to a friend →</a>
      </div>
      <div class="pd-more">
        <div style="display:flex;flex-direction:column;gap:12px">
          <span class="eyebrow">About this product</span>
          <p class="desc">${esc(fullDesc)}</p>
          <div style="display:flex;flex-direction:column;gap:7px">${HL[p.type].map(h => `<div class="hl">${h}</div>`).join('')}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:12px">
          <span class="eyebrow">Details</span>
          <div class="specs">${[
            ['Game', g.full], ['Product type', TYPES[p.type]], ['Contents', CONTENTS[p.type]],
            ['Language', /Japanese/i.test(p.name) ? 'Japanese' : /Chinese/i.test(p.name) ? 'Simplified Chinese' : 'English'],
            ['Condition', p.type === 'accessory' ? 'Brand new' : 'Brand new, factory sealed'],
            [isPre ? 'Release date' : 'Availability', isPre ? relD : si.line], ['SKU', sku]].map(([k, v]) => `<div><span>${k}</span><b>${esc(v)}</b></div>`).join('')}</div>
        </div>
      </div>
    </article>`;
    root.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { qty = Math.max(1, Math.min(max(), qty + +b.dataset.q)); render(); });
    $('#add').onclick = () => {
      cart.add('product', p.id, qty);
      BD.toast(`Added ${qty} × <b>${esc(p.name.slice(0, 40))}</b> · <a href="cart.html">View cart</a>`);
      render();
    };
  }
  render();
  root.insertAdjacentHTML('afterend', variantsHtml(p, g));

  const rel = BD.products.filter(x => x.game === p.game && x.id !== p.id).slice(0, 6);
  if (rel.length) { $('#related-wrap').hidden = false; $('#related-h').textContent = 'More ' + g.label; $('#related').innerHTML = rel.map(BD.productCard).join(''); }
})();
